import html
import logging
import os
from urllib.parse import urlencode
import requests
from django.conf import settings

logger = logging.getLogger(__name__)

PRODUCTION_FRONTEND_URL = "https://designtemptation.com"
RESET_EXPIRY_MINUTES = 30


def get_frontend_base_url(request=None) -> str:
    """
    Returns the production frontend base URL for password reset links.
    Checks explicit env vars first, then falls back to a trusted CORS Origin
    on the incoming request (so Vercel preview/production domains work before
    custom domain DNS cutover), and finally defaults to PRODUCTION_FRONTEND_URL.
    Rejects localhost/127.0.0.1 when DEBUG is False.
    """
    candidates = [
        os.environ.get("FRONTEND_URL", ""),
        os.environ.get("NEXT_PUBLIC_SITE_URL", ""),
        os.environ.get("SITE_URL", ""),
    ]
    for raw in candidates:
        trimmed = raw.strip().rstrip("/")
        if not trimmed:
            continue
        if not settings.DEBUG and ("localhost" in trimmed or "127.0.0.1" in trimmed):
            return PRODUCTION_FRONTEND_URL
        return trimmed

    if request is not None:
        origin = request.META.get("HTTP_ORIGIN", "").strip().rstrip("/")
        allowed_origins = {
            o.strip().rstrip("/")
            for o in getattr(settings, "CORS_ALLOWED_ORIGINS", [])
            if o
        }
        if origin and origin in allowed_origins:
            if settings.DEBUG or ("localhost" not in origin and "127.0.0.1" not in origin):
                return origin

    return PRODUCTION_FRONTEND_URL


def build_password_reset_url(uid: str, raw_token: str, request=None) -> str:
    base_url = get_frontend_base_url(request=request)
    query = urlencode({"uid": uid, "token": raw_token})
    return f"{base_url}/reset-password?{query}"


def get_password_reset_recipient(user) -> tuple[str | None, str | None]:
    """
    Returns the registered email address of the matched user account.
    Password reset emails are sent only to the account's registered email
    and are never silently redirected to another inbox.
    """
    recipient_email = (getattr(user, "email", "") or "").strip()
    if not recipient_email:
        logger.warning("Password reset email skipped: user email missing.")
        return None, "MISSING_RECIPIENT"
    return recipient_email, None


def send_password_reset_email(user, uid: str, raw_token: str, expiry_minutes: int = RESET_EXPIRY_MINUTES, request=None) -> tuple[bool, str | None]:
    """
    Dispatches a branded DESIGN TEMPTATION password reset email via Resend.
    Never logs raw tokens or API credentials.
    """
    api_key = os.environ.get("RESEND_API_KEY", "").strip()
    from_email = (
        os.environ.get("RESEND_FROM_EMAIL", "").strip()
        or os.environ.get("ENQUIRY_FROM_EMAIL", "").strip()
        or os.environ.get("DEFAULT_FROM_EMAIL", "").strip()
    )

    if not api_key or not from_email:
        logger.warning("Password reset email skipped: Resend configuration missing.")
        return False, "MISSING_CONFIGURATION"

    recipient_email, recipient_err = get_password_reset_recipient(user)
    if recipient_err or not recipient_email:
        return False, recipient_err or "MISSING_RECIPIENT"

    reset_url = build_password_reset_url(uid, raw_token, request=request)
    display_name = (user.first_name or user.email.split("@")[0] or "Client").strip()
    escaped_name = html.escape(display_name)
    escaped_url = html.escape(reset_url, quote=True)
    account_label = "Studio Administrator" if (user.is_staff or user.is_superuser) else "Client Account"

    subject = "Reset Your DESIGN TEMPTATION Password"
    html_body = f"""
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #171615; background-color: #FAF8F5; border: 1px solid #ECE7DF; padding: 32px;">
      <p style="margin: 0 0 8px 0; font-size: 11px; letter-spacing: 0.25em; text-transform: uppercase; color: #8C877E;">
        DESIGN TEMPTATION &bull; {account_label}
      </p>
      <h1 style="margin: 0 0 18px 0; font-size: 24px; font-weight: 500; color: #171615; border-bottom: 1px solid #ECE7DF; padding-bottom: 14px;">
        Password Reset Request
      </h1>
      <p style="margin: 0 0 14px 0; font-size: 14px; line-height: 1.6; color: #3F3C37;">
        Hello {escaped_name},
      </p>
      <p style="margin: 0 0 22px 0; font-size: 14px; line-height: 1.6; color: #3F3C37;">
        We received a request to reset the password for your DESIGN TEMPTATION account. Use the button below to choose a new password. This link is valid for <strong>{expiry_minutes} minutes</strong> and can only be used once.
      </p>
      <div style="margin: 26px 0; text-align: center;">
        <a href="{escaped_url}" style="display: inline-block; background-color: #171615; color: #FAF8F5; text-decoration: none; font-size: 12px; font-weight: 600; letter-spacing: 0.16em; text-transform: uppercase; padding: 14px 28px;">
          Reset Password
        </a>
      </div>
      <p style="margin: 0 0 12px 0; font-size: 12px; line-height: 1.6; color: #5A5752;">
        If the button does not work, copy and paste this link into your browser:
      </p>
      <p style="margin: 0 0 22px 0; font-size: 12px; word-break: break-all; color: #171615;">
        <a href="{escaped_url}" style="color: #171615;">{escaped_url}</a>
      </p>
      <p style="margin: 0; font-size: 12px; line-height: 1.6; color: #8C877E; border-top: 1px solid #ECE7DF; padding-top: 16px;">
        If you did not request a password reset, you can safely ignore this email. Your existing password remains unchanged.
      </p>
    </div>
    """

    try:
        response = requests.post(
            "https://api.resend.com/emails",
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json",
            },
            json={
                "from": from_email,
                "to": [recipient_email],
                "subject": subject,
                "html": html_body,
            },
            timeout=10,
        )
        if 200 <= response.status_code < 300:
            return True, None
        logger.warning("Password reset email provider returned status %s.", response.status_code)
        return False, f"PROVIDER_STATUS_{response.status_code}"
    except requests.RequestException:
        logger.warning("Password reset email request failed due to network/transport error.")
        return False, "TRANSPORT_ERROR"
    except Exception:
        logger.warning("Password reset email failed due to an unexpected dispatch error.")
        return False, "DISPATCH_ERROR"
