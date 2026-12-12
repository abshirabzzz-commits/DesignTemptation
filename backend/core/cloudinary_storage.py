import hashlib
import logging
import os
import time
import requests

logger = logging.getLogger(__name__)

CLOUDINARY_UPLOAD_FOLDER = "design-temptation/uploads"


def get_cloudinary_config() -> tuple[dict[str, str] | None, str | None]:
    """
    Reads Cloudinary credentials from environment variables.
    Returns (config, None) when all three variables are present,
    (None, "INCOMPLETE_CONFIGURATION") if partially configured, or
    (None, "NOT_CONFIGURED") if all three are unset.
    Never logs credential values.
    """
    cloud_name = os.environ.get("CLOUDINARY_CLOUD_NAME", "").strip()
    api_key = os.environ.get("CLOUDINARY_API_KEY", "").strip()
    api_secret = os.environ.get("CLOUDINARY_API_SECRET", "").strip()

    values = [cloud_name, api_key, api_secret]
    if all(values):
        return {
            "cloud_name": cloud_name,
            "api_key": api_key,
            "api_secret": api_secret,
        }, None

    if any(values):
        logger.warning(
            "Cloudinary storage is partially configured; all of "
            "CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET are required."
        )
        return None, "INCOMPLETE_CONFIGURATION"

    return None, "NOT_CONFIGURED"


def sign_cloudinary_params(params: dict[str, str], api_secret: str) -> str:
    """
    Generates a Cloudinary SHA-1 upload signature for sorted upload parameters.
    """
    serialized = "&".join(f"{k}={params[k]}" for k in sorted(params.keys()))
    payload = f"{serialized}{api_secret}"
    return hashlib.sha1(payload.encode("utf-8")).hexdigest()


def upload_image_to_cloudinary(
    uploaded_file,
    folder: str = CLOUDINARY_UPLOAD_FOLDER,
) -> tuple[str | None, str | None, str | None]:
    """
    Uploads an image file to Cloudinary via the signed Upload API and returns
    (secure_url, filename, error_code).
    Never logs API keys, secrets, or signatures.
    """
    config, err_code = get_cloudinary_config()
    if err_code or not config:
        return None, None, err_code or "NOT_CONFIGURED"

    timestamp = str(int(time.time()))
    sign_params = {
        "folder": folder,
        "timestamp": timestamp,
    }
    signature = sign_cloudinary_params(sign_params, config["api_secret"])

    if hasattr(uploaded_file, "seek"):
        try:
            uploaded_file.seek(0)
        except Exception:
            pass

    content_type = getattr(uploaded_file, "content_type", None) or "application/octet-stream"
    original_name = os.path.basename(getattr(uploaded_file, "name", "upload.jpg")).replace(" ", "_")
    endpoint = f"https://api.cloudinary.com/v1_1/{config['cloud_name']}/image/upload"

    try:
        response = requests.post(
            endpoint,
            data={
                "api_key": config["api_key"],
                "folder": folder,
                "signature": signature,
                "timestamp": timestamp,
            },
            files={
                "file": (original_name, uploaded_file.read(), content_type),
            },
            timeout=20,
        )
    except requests.RequestException:
        logger.warning("Cloudinary image upload failed due to a network/transport error.")
        return None, None, "TRANSPORT_ERROR"
    except Exception:
        logger.warning("Cloudinary image upload failed due to an unexpected error.")
        return None, None, "UPLOAD_ERROR"

    if not (200 <= response.status_code < 300):
        logger.warning("Cloudinary image upload returned status %s.", response.status_code)
        return None, None, f"PROVIDER_STATUS_{response.status_code}"

    try:
        payload = response.json()
    except ValueError:
        logger.warning("Cloudinary image upload returned invalid JSON.")
        return None, None, "INVALID_RESPONSE"

    secure_url = (payload.get("secure_url") or "").strip()
    if not secure_url:
        logger.warning("Cloudinary image upload response missing secure_url.")
        return None, None, "MISSING_URL"

    filename = (payload.get("public_id") or original_name).split("/")[-1]
    return secure_url, filename, None
