from django.test import TestCase, override_settings
from unittest.mock import patch, MagicMock
from datetime import timedelta
import html
import os
import re
from django.core.cache import cache
from django.utils import timezone
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status
from rest_framework.authtoken.models import Token
from django.utils.http import urlsafe_base64_encode
from django.utils.encoding import force_bytes
from accounts.models import CustomerProfile, PasswordResetToken

User = get_user_model()

class AccountsAuthenticationTestCase(TestCase):
    def setUp(self):
        cache.clear()
        self.client = APIClient()
        self.user = User.objects.create_user(
            username="kavya@example.com",
            email="kavya@example.com",
            first_name="Kavya",
            last_name="Reddy",
            password="SecureCustomerPassword123!"
        )
        self.token, _ = Token.objects.get_or_create(user=self.user)

    def test_customer_registration_success(self):
        payload = {
            "name": "Vikram Sethi",
            "email": "vikram.sethi@example.com",
            "password": "StrongPassword2026!",
            "phone": "+91 98765 43210"
        }
        response = self.client.post("/api/auth/register/", payload, format="json")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(response.data["success"])
        self.assertTrue("token" in response.data)
        self.assertEqual(response.data["user"]["email"], "vikram.sethi@example.com")
        self.assertEqual(response.data["user"]["first_name"], "Vikram")
        self.assertEqual(response.data["user"]["last_name"], "Sethi")

        # Verify CustomerProfile created
        user = User.objects.get(email="vikram.sethi@example.com")
        self.assertTrue(hasattr(user, 'customer_profile'))
        self.assertEqual(user.customer_profile.phone, "+91 98765 43210")

    def test_registration_rejects_duplicate_email(self):
        payload = {
            "name": "Kavya Duplicate",
            "email": "kavya@example.com",
            "password": "AnotherPassword123!",
        }
        response = self.client.post("/api/auth/register/", payload, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertFalse(response.data["success"])
        self.assertIn("email", response.data["errors"])

    def test_registration_rejects_short_password(self):
        payload = {
            "name": "Short Pass",
            "email": "shortpass@example.com",
            "password": "123",
        }
        response = self.client.post("/api/auth/register/", payload, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertFalse(response.data["success"])

    def test_customer_login_success(self):
        payload = {
            "email": "kavya@example.com",
            "password": "SecureCustomerPassword123!"
        }
        response = self.client.post("/api/auth/login/", payload, format="json")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data["success"])
        self.assertEqual(response.data["token"], self.token.key)
        self.assertEqual(response.data["user"]["email"], "kavya@example.com")

    def test_customer_login_invalid_password(self):
        payload = {
            "email": "kavya@example.com",
            "password": "WrongPassword999!"
        }
        response = self.client.post("/api/auth/login/", payload, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertFalse(response.data["success"])

    def test_current_user_me_endpoint_requires_auth(self):
        unauth_res = self.client.get("/api/auth/me/")
        self.assertEqual(unauth_res.status_code, status.HTTP_401_UNAUTHORIZED)

        self.client.credentials(HTTP_AUTHORIZATION=f"Token {self.token.key}")
        auth_res = self.client.get("/api/auth/me/")
        self.assertEqual(auth_res.status_code, status.HTTP_200_OK)
        self.assertEqual(auth_res.data["user"]["email"], "kavya@example.com")

    def test_customer_profile_update(self):
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {self.token.key}")
        payload = {
            "phone": "+91 99887 76655",
            "delivery_address": "Villa 18, Palm Meadows",
            "city": "Bengaluru",
            "state": "Karnataka",
            "postal_code": "560066"
        }
        patch_res = self.client.patch("/api/auth/profile/", payload, format="json")
        self.assertEqual(patch_res.status_code, status.HTTP_200_OK)
        self.assertTrue(patch_res.data["success"])

        self.user.refresh_from_db()
        self.assertEqual(self.user.customer_profile.phone, "+91 99887 76655")
        self.assertEqual(self.user.customer_profile.delivery_address, "Villa 18, Palm Meadows")

    def test_customer_logout_invalidates_token(self):
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {self.token.key}")
        logout_res = self.client.post("/api/auth/logout/")
        self.assertEqual(logout_res.status_code, status.HTTP_200_OK)
        self.assertTrue(logout_res.data["success"])

        # Subsequent authenticated request should now fail
        next_res = self.client.get("/api/auth/me/")
        self.assertEqual(next_res.status_code, status.HTTP_401_UNAUTHORIZED)

    @patch("accounts.email.requests.post")
    @patch.dict(os.environ, {"RESEND_API_KEY": "re_test_key", "ENQUIRY_FROM_EMAIL": "DESIGN TEMPTATION <noreply@designtemptation.com>", "FRONTEND_URL": "https://designtemptation.com"})
    def test_password_reset_flow(self, mock_post):
        mock_resp = MagicMock()
        mock_resp.status_code = 200
        mock_post.return_value = mock_resp

        # 1. Request reset endpoint
        req_res = self.client.post("/api/auth/password-reset/", {"email": "kavya@example.com"}, format="json")
        self.assertEqual(req_res.status_code, status.HTTP_200_OK)
        self.assertTrue(req_res.data["success"])
        mock_post.assert_called_once()

        # Verify reset URL uses production domain and customer email is the recipient
        self.assertEqual(mock_post.call_args.kwargs["json"]["to"], ["kavya@example.com"])
        sent_html = html.unescape(mock_post.call_args.kwargs["json"]["html"])
        match = re.search(r"https://designtemptation\.com/reset-password\?uid=([^&\"]+)&token=([^&\"]+)", sent_html)
        self.assertIsNotNone(match)
        uid, raw_token = match.group(1), match.group(2)

        # Verify raw token is NOT stored in DB (only SHA-256 hash)
        stored = PasswordResetToken.objects.filter(user=self.user).first()
        self.assertIsNotNone(stored)
        self.assertNotEqual(stored.token_hash, raw_token)
        self.assertEqual(stored.token_hash, PasswordResetToken.hash_token(raw_token))

        old_token_key = self.token.key

        # 2. Confirm reset using server token
        confirm_payload = {
            "uid": uid,
            "token": raw_token,
            "new_password": "NewUltraSecurePassword2026!",
            "confirm_password": "NewUltraSecurePassword2026!",
        }
        confirm_res = self.client.post("/api/auth/password-reset-confirm/", confirm_payload, format="json")
        self.assertEqual(confirm_res.status_code, status.HTTP_200_OK)
        self.assertTrue(confirm_res.data["success"])
        self.assertFalse(confirm_res.data["is_staff"])

        # Old auth token must be invalidated
        self.assertFalse(Token.objects.filter(key=old_token_key).exists())

        # 3. Token reuse must be rejected
        reuse_res = self.client.post("/api/auth/password-reset-confirm/", confirm_payload, format="json")
        self.assertEqual(reuse_res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertFalse(reuse_res.data["success"])

        # 4. Test login with new password
        login_res = self.client.post("/api/auth/login/", {
            "email": "kavya@example.com",
            "password": "NewUltraSecurePassword2026!"
        }, format="json")
        self.assertEqual(login_res.status_code, status.HTTP_200_OK)
        self.assertTrue(login_res.data["success"])

    def test_google_auth_rejects_missing_or_invalid_token(self):
        bad_res = self.client.post("/api/auth/google/", {"credential": "invalid-garbage-token"}, format="json")
        self.assertEqual(bad_res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertFalse(bad_res.data["success"])

    @override_settings(DEBUG=False, GOOGLE_CLIENT_ID="official-dt-client-id.apps.googleusercontent.com")
    @patch("google.oauth2.id_token.verify_oauth2_token")
    def test_google_auth_accepts_valid_token_with_matching_audience(self, mock_verify):
        mock_verify.return_value = {
            "iss": "https://accounts.google.com",
            "aud": "official-dt-client-id.apps.googleusercontent.com",
            "email_verified": True,
            "email": "ananya.rao@example.com",
            "given_name": "Ananya",
            "family_name": "Rao",
        }
        res = self.client.post("/api/auth/google/", {"credential": "header.payload.signature"}, format="json")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertTrue(res.data["success"])
        self.assertIn("token", res.data)
        self.assertEqual(res.data["user"]["email"], "ananya.rao@example.com")
        mock_verify.assert_called_once()
        self.assertEqual(mock_verify.call_args[0][2], "official-dt-client-id.apps.googleusercontent.com")

    @override_settings(DEBUG=False, GOOGLE_CLIENT_ID="official-dt-client-id.apps.googleusercontent.com")
    @patch("google.oauth2.id_token.verify_oauth2_token")
    def test_google_auth_rejects_wrong_audience(self, mock_verify):
        mock_verify.return_value = {
            "iss": "https://accounts.google.com",
            "aud": "attacker-other-app-client-id.apps.googleusercontent.com",
            "email_verified": True,
            "email": "ananya.rao@example.com",
        }
        res = self.client.post("/api/auth/google/", {"credential": "header.payload.signature"}, format="json")
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertFalse(res.data["success"])
        self.assertFalse(User.objects.filter(email="ananya.rao@example.com").exists())

    @override_settings(DEBUG=False, GOOGLE_CLIENT_ID="")
    @patch("google.oauth2.id_token.verify_oauth2_token")
    def test_google_auth_fails_closed_in_production_without_client_id(self, mock_verify):
        res = self.client.post("/api/auth/google/", {"credential": "header.payload.signature"}, format="json")
        self.assertEqual(res.status_code, status.HTTP_503_SERVICE_UNAVAILABLE)
        self.assertFalse(res.data["success"])
        mock_verify.assert_not_called()

    @override_settings(DEBUG=False, GOOGLE_CLIENT_ID="official-dt-client-id.apps.googleusercontent.com")
    @patch("google.oauth2.id_token.verify_oauth2_token")
    def test_google_auth_signs_in_existing_customer(self, mock_verify):
        mock_verify.return_value = {
            "iss": "accounts.google.com",
            "aud": "official-dt-client-id.apps.googleusercontent.com",
            "email_verified": True,
            "email": "kavya@example.com",
            "given_name": "Kavya",
            "family_name": "Reddy",
        }
        res = self.client.post("/api/auth/google/", {"credential": "header.payload.signature"}, format="json")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertTrue(res.data["success"])
        self.assertEqual(res.data["token"], self.token.key)

    @patch("accounts.email.requests.post")
    @patch.dict(
        os.environ,
        {
            "RESEND_API_KEY": "re_test_key",
            "ENQUIRY_FROM_EMAIL": "DESIGN TEMPTATION <noreply@designtemptation.com>",
            "ENQUIRY_TO_EMAIL": "enquiriesdesigntemptation@gmail.com",
        },
    )
    def test_admin_staff_password_reset_flow(self, mock_post):
        mock_resp = MagicMock()
        mock_resp.status_code = 200
        mock_post.return_value = mock_resp

        admin_user = User.objects.create_user(
            username="admin_dt@gmail.com",
            email="admin_dt@gmail.com",
            first_name="Studio",
            last_name="Curator",
            password="OldAdminPassword123!",
            is_staff=True,
        )
        admin_token, _ = Token.objects.get_or_create(user=admin_user)

        req_res = self.client.post("/api/auth/password-reset/", {"email": "admin_dt@gmail.com"}, format="json")
        self.assertEqual(req_res.status_code, status.HTTP_200_OK)
        mock_post.assert_called_once()
        # Reset email must go strictly to the registered account email, never redirected to ENQUIRY_TO_EMAIL
        self.assertEqual(mock_post.call_args.kwargs["json"]["to"], ["admin_dt@gmail.com"])

        sent_html = html.unescape(mock_post.call_args.kwargs["json"]["html"])
        match = re.search(r"uid=([^&\"]+)&token=([^&\"]+)", sent_html)
        self.assertIsNotNone(match)
        uid, raw_token = match.group(1), match.group(2)

        confirm_res = self.client.post("/api/auth/password-reset-confirm/", {
            "uid": uid,
            "token": raw_token,
            "new_password": "NewAdminPassword2026!",
            "confirm_password": "NewAdminPassword2026!",
        }, format="json")
        self.assertEqual(confirm_res.status_code, status.HTTP_200_OK)
        self.assertTrue(confirm_res.data["is_staff"])
        self.assertFalse(Token.objects.filter(key=admin_token.key).exists())

        login_res = self.client.post("/api/auth/login/", {
            "email": "admin_dt@gmail.com",
            "password": "NewAdminPassword2026!",
        }, format="json")
        self.assertEqual(login_res.status_code, status.HTTP_200_OK)
        self.assertTrue(login_res.data["user"]["is_staff"])

    @patch("accounts.email.requests.post")
    @patch.dict(
        os.environ,
        {
            "RESEND_API_KEY": "re_test_key",
            "ENQUIRY_FROM_EMAIL": "DESIGN TEMPTATION <noreply@designtemptation.com>",
            "ENQUIRY_TO_EMAIL": "enquiriesdesigntemptation@gmail.com",
        },
    )
    def test_admin_reset_only_sends_to_enquiries_email_if_registered(self, mock_post):
        mock_resp = MagicMock()
        mock_resp.status_code = 200
        mock_post.return_value = mock_resp

        User.objects.create_user(
            username="admin_dt@gmail.com",
            email="admin_dt@gmail.com",
            password="OldAdminPassword123!",
            is_staff=True,
        )

        # enquiriesdesigntemptation@gmail.com is NOT registered yet -> no email sent
        unregistered_res = self.client.post(
            "/api/auth/password-reset/",
            {"email": "enquiriesdesigntemptation@gmail.com"},
            format="json",
        )
        self.assertEqual(unregistered_res.status_code, status.HTTP_200_OK)
        self.assertTrue(unregistered_res.data["success"])
        mock_post.assert_not_called()

        # Once an admin account actually has enquiriesdesigntemptation@gmail.com registered, it receives the email
        User.objects.create_user(
            username="enquiriesdesigntemptation@gmail.com",
            email="enquiriesdesigntemptation@gmail.com",
            password="StudioAdminPassword123!",
            is_staff=True,
        )
        registered_res = self.client.post(
            "/api/auth/password-reset/",
            {"email": "enquiriesdesigntemptation@gmail.com"},
            format="json",
        )
        self.assertEqual(registered_res.status_code, status.HTTP_200_OK)
        mock_post.assert_called_once()
        self.assertEqual(mock_post.call_args.kwargs["json"]["to"], ["enquiriesdesigntemptation@gmail.com"])

    @patch("accounts.email.requests.post")
    @patch.dict(
        os.environ,
        {
            "RESEND_API_KEY": "re_test_key",
            "ENQUIRY_FROM_EMAIL": "DESIGN TEMPTATION <noreply@designtemptation.com>",
            "ENQUIRY_TO_EMAIL": "",
        },
    )
    def test_admin_reset_sends_to_own_email_without_enquiry_to_email(self, mock_post):
        mock_resp = MagicMock()
        mock_resp.status_code = 200
        mock_post.return_value = mock_resp

        superuser = User.objects.create_superuser(
            username="super_dt@gmail.com",
            email="super_dt@gmail.com",
            password="SuperAdminPassword123!",
        )
        res = self.client.post("/api/auth/password-reset/", {"email": superuser.email}, format="json")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertTrue(res.data["success"])
        mock_post.assert_called_once()
        self.assertEqual(mock_post.call_args.kwargs["json"]["to"], ["super_dt@gmail.com"])

    @patch("accounts.email.requests.post")
    def test_password_reset_unknown_email_returns_generic_success(self, mock_post):
        res = self.client.post("/api/auth/password-reset/", {"email": "nonexistent@example.com"}, format="json")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertTrue(res.data["success"])
        mock_post.assert_not_called()
        self.assertEqual(PasswordResetToken.objects.count(), 0)

    def test_password_reset_rejects_expired_and_invalid_tokens(self):
        uid = urlsafe_base64_encode(force_bytes(self.user.pk))
        token_obj, raw_token = PasswordResetToken.create_for_user(self.user, expiry_minutes=30)

        # Invalid token
        bad_res = self.client.post("/api/auth/password-reset-confirm/", {
            "uid": uid,
            "token": "completely-invalid-token",
            "new_password": "ValidPassword2026!",
            "confirm_password": "ValidPassword2026!",
        }, format="json")
        self.assertEqual(bad_res.status_code, status.HTTP_400_BAD_REQUEST)

        # Expired token
        token_obj.expires_at = timezone.now() - timedelta(minutes=1)
        token_obj.save(update_fields=["expires_at"])
        exp_res = self.client.post("/api/auth/password-reset-confirm/", {
            "uid": uid,
            "token": raw_token,
            "new_password": "ValidPassword2026!",
            "confirm_password": "ValidPassword2026!",
        }, format="json")
        self.assertEqual(exp_res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("expired", str(exp_res.data).lower())

    def test_password_reset_validation_and_confirmation_mismatch(self):
        uid = urlsafe_base64_encode(force_bytes(self.user.pk))
        _, raw_token = PasswordResetToken.create_for_user(self.user, expiry_minutes=30)

        mismatch_res = self.client.post("/api/auth/password-reset-confirm/", {
            "uid": uid,
            "token": raw_token,
            "new_password": "ValidPassword2026!",
            "confirm_password": "DifferentPassword2026!",
        }, format="json")
        self.assertEqual(mismatch_res.status_code, status.HTTP_400_BAD_REQUEST)

        weak_res = self.client.post("/api/auth/password-reset-confirm/", {
            "uid": uid,
            "token": raw_token,
            "new_password": "password",
            "confirm_password": "password",
        }, format="json")
        self.assertEqual(weak_res.status_code, status.HTTP_400_BAD_REQUEST)

    @patch("accounts.email.requests.post", side_effect=Exception("Simulated failure"))
    def test_password_reset_handles_email_delivery_failure_safely(self, _mock_post):
        with patch("accounts.email.requests.post") as mock_req:
            import requests as req_lib
            mock_req.side_effect = req_lib.RequestException("Network timeout")
            with patch.dict(os.environ, {"RESEND_API_KEY": "re_test_key", "ENQUIRY_FROM_EMAIL": "DESIGN TEMPTATION <noreply@designtemptation.com>"}):
                res = self.client.post("/api/auth/password-reset/", {"email": "kavya@example.com"}, format="json")
                self.assertEqual(res.status_code, status.HTTP_200_OK)
                self.assertTrue(res.data["success"])

    def test_password_reset_rate_limiting(self):
        for _ in range(5):
            res = self.client.post("/api/auth/password-reset/", {"email": "unknown@example.com"}, format="json")
            self.assertEqual(res.status_code, status.HTTP_200_OK)
        throttled = self.client.post("/api/auth/password-reset/", {"email": "unknown@example.com"}, format="json")
        self.assertEqual(throttled.status_code, status.HTTP_429_TOO_MANY_REQUESTS)

    @override_settings(DEBUG=False)
    @patch.dict(os.environ, {"FRONTEND_URL": "https://design-temptation.vercel.app"})
    def test_reset_url_uses_configured_vercel_frontend_url(self):
        from accounts.email import build_password_reset_url
        url = build_password_reset_url("Mg", "tok123")
        self.assertEqual(url, "https://design-temptation.vercel.app/reset-password?uid=Mg&token=tok123")
        self.assertNotIn("designtemptation.com", url)
        self.assertNotIn("/lander", url)

    @override_settings(DEBUG=False)
    @patch.dict(os.environ, {"FRONTEND_URL": "http://localhost:3000", "NEXT_PUBLIC_SITE_URL": ""})
    def test_reset_url_rejects_localhost_in_production(self):
        from accounts.email import build_password_reset_url
        url = build_password_reset_url("Mg", "abc+123/=")
        self.assertTrue(url.startswith("https://designtemptation.com/reset-password?"))
        self.assertNotIn("/lander", url)
        self.assertNotIn("localhost", url)
        self.assertIn("uid=Mg", url)
        self.assertIn("token=abc%2B123%2F%3D", url)

    @patch("accounts.email.requests.post")
    @patch.dict(os.environ, {"RESEND_API_KEY": "re_test_key", "ENQUIRY_FROM_EMAIL": "DESIGN TEMPTATION <noreply@designtemptation.com>"})
    def test_password_reset_handles_provider_500_without_unhandled_error(self, mock_post):
        mock_resp = MagicMock()
        mock_resp.status_code = 500
        mock_post.return_value = mock_resp

        res = self.client.post("/api/auth/password-reset/", {"email": "kavya@example.com"}, format="json")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertTrue(res.data["success"])

    @patch("accounts.models.PasswordResetToken.create_for_user")
    def test_password_reset_handles_database_error_cleanly(self, mock_create):
        from django.db import OperationalError
        mock_create.side_effect = OperationalError("no such table: accounts_passwordresettoken")

        res = self.client.post("/api/auth/password-reset/", {"email": "kavya@example.com"}, format="json")
        self.assertEqual(res.status_code, status.HTTP_503_SERVICE_UNAVAILABLE)
        self.assertFalse(res.data["success"])

    @override_settings(
        DEBUG=False,
        CORS_ALLOWED_ORIGINS=[
            "https://design-temptation.vercel.app",
            "https://designtemptation.com",
        ],
    )
    @patch.dict(os.environ, {"FRONTEND_URL": "", "NEXT_PUBLIC_SITE_URL": "", "SITE_URL": ""})
    def test_reset_url_falls_back_to_trusted_origin_when_env_unset(self):
        from django.test import RequestFactory
        from accounts.email import build_password_reset_url

        rf = RequestFactory()
        req = rf.post("/api/auth/password-reset/", HTTP_ORIGIN="https://design-temptation.vercel.app")
        url = build_password_reset_url("Mg", "tok123", request=req)
        self.assertEqual(url, "https://design-temptation.vercel.app/reset-password?uid=Mg&token=tok123")

    @override_settings(
        DEBUG=False,
        CORS_ALLOWED_ORIGINS=[
            "https://design-temptation.vercel.app",
            "https://designtemptation.com",
        ],
    )
    @patch.dict(os.environ, {"FRONTEND_URL": "", "NEXT_PUBLIC_SITE_URL": "", "SITE_URL": ""})
    def test_reset_url_ignores_untrusted_origin_when_env_unset(self):
        from django.test import RequestFactory
        from accounts.email import build_password_reset_url

        rf = RequestFactory()
        req = rf.post("/api/auth/password-reset/", HTTP_ORIGIN="https://evil.example.com")
        url = build_password_reset_url("Mg", "tok123", request=req)
        self.assertEqual(url, "https://designtemptation.com/reset-password?uid=Mg&token=tok123")
