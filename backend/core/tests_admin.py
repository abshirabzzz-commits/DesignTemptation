import os
from unittest.mock import MagicMock, patch
from django.test import TestCase, override_settings
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status
from django.core.files.uploadedfile import SimpleUploadedFile
from reviews.models import Review
from services.models import Service
from site_settings.models import SiteSetting
from projects.models import Project

User = get_user_model()

class AdminDashboardIntegrationTestCase(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.admin_user = User.objects.create_superuser(
            username="testadmin@designtemptation.com",
            email="testadmin@designtemptation.com",
            password="AdminPassword123!",
            first_name="Studio",
            last_name="Director"
        )
        self.customer_user = User.objects.create_user(
            username="client@example.com",
            email="client@example.com",
            password="ClientPassword123!",
            first_name="Client",
            last_name="User"
        )

        # Seed sample project
        self.project = Project.objects.create(
            title="Aura Villa",
            slug="aura-villa",
            location="Bengaluru",
            category="Interior Design",
            short_description="A serene villa.",
            description="Detailed narrative of Aura Villa.",
            cover_image="/images/projects/project-01-horizontal.jpg",
            featured=True
        )

    def test_admin_overview_requires_staff_credentials(self):
        # 1. Unauthenticated request rejected with 401
        res = self.client.get('/api/admin/overview/')
        self.assertIn(res.status_code, [status.HTTP_401_UNAUTHORIZED, status.HTTP_403_FORBIDDEN])

        # 2. Customer user rejected with 403
        self.client.force_authenticate(user=self.customer_user)
        res = self.client.get('/api/admin/overview/')
        self.assertEqual(res.status_code, status.HTTP_403_FORBIDDEN)

        # 3. Staff user granted access with 200
        self.client.force_authenticate(user=self.admin_user)
        res = self.client.get('/api/admin/overview/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertTrue(res.data['success'])
        self.assertGreaterEqual(res.data['stats']['total_projects'], 1)

    def test_customer_management_endpoints(self):
        # 1. Forbidden for regular customers
        self.client.force_authenticate(user=self.customer_user)
        res = self.client.get('/api/admin/customers/')
        self.assertEqual(res.status_code, status.HTTP_403_FORBIDDEN)

        # 2. Permitted for admin; excludes staff accounts so count matches overview total_customers
        self.client.force_authenticate(user=self.admin_user)
        res = self.client.get('/api/admin/customers/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertTrue(res.data['success'])
        self.assertEqual(res.data['count'], 1)
        self.assertEqual(res.data['data'][0]['email'], 'client@example.com')

        overview_res = self.client.get('/api/admin/overview/')
        self.assertEqual(overview_res.status_code, status.HTTP_200_OK)
        self.assertEqual(overview_res.data['stats']['total_customers'], res.data['count'])
        self.assertEqual(overview_res.data['stats']['total_projects'], 1)
        self.assertEqual(overview_res.data['stats']['total_enquiries'], 0)
        self.assertEqual(overview_res.data['stats']['pending_enquiries'], 0)
        self.assertEqual(overview_res.data['stats']['total_active_services'], 0)
        self.assertEqual(overview_res.data['stats']['total_reviews'], 0)
        self.assertEqual(overview_res.data['stats']['pending_reviews'], 0)

        # 3. Search customers
        res = self.client.get('/api/admin/customers/?search=client@example.com')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data['count'], 1)
        self.assertEqual(res.data['data'][0]['email'], 'client@example.com')

    @override_settings(DEBUG=True)
    @patch.dict(os.environ, {"CLOUDINARY_CLOUD_NAME": "", "CLOUDINARY_API_KEY": "", "CLOUDINARY_API_SECRET": ""})
    def test_image_upload_endpoint(self):
        from django.core.files.storage import default_storage
        # 1. Reject unauthorized
        self.client.force_authenticate(user=self.customer_user)
        dummy_file = SimpleUploadedFile("test.jpg", b"fake image content", content_type="image/jpeg")
        res = self.client.post('/api/upload/', {'file': dummy_file}, format='multipart')
        self.assertEqual(res.status_code, status.HTTP_403_FORBIDDEN)

        # 2. Accept staff upload (local dev fallback when Cloudinary env is unset)
        self.client.force_authenticate(user=self.admin_user)
        dummy_file = SimpleUploadedFile("hero.png", b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR", content_type="image/png")
        res = self.client.post('/api/upload/', {'file': dummy_file}, format='multipart')
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        payload = res.json()
        self.assertTrue(payload['success'])
        self.assertIn('/media/uploads/', payload['url'])
        saved_path = f"uploads/{payload['filename']}"
        if default_storage.exists(saved_path):
            default_storage.delete(saved_path)

    def test_reviews_crud_and_moderation(self):
        # 1. Create review as admin
        self.client.force_authenticate(user=self.admin_user)
        res = self.client.post('/api/reviews/', {
            "client_name": "Sarah Connor",
            "quote": "Incredible attention to tactile luxury.",
            "rating": 5,
            "project_type": "Penthouse",
            "location": "Bengaluru",
            "is_approved": False,
            "is_featured": False
        }, format='json')
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        rev_id = res.data['id']

        # 2. Public cannot see unapproved review
        self.client.force_authenticate(user=None)
        res = self.client.get('/api/reviews/')
        self.assertNotIn(rev_id, [r['id'] for r in res.data if isinstance(r, dict)])

        # 3. Admin can approve review
        self.client.force_authenticate(user=self.admin_user)
        res = self.client.post(f'/api/reviews/{rev_id}/toggle_approval/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertTrue(res.data['is_approved'])

        # 4. Public can now see approved review
        self.client.force_authenticate(user=None)
        res = self.client.get('/api/reviews/')
        self.assertIn(rev_id, [r['id'] for r in res.data if isinstance(r, dict)])

    def test_services_crud(self):
        self.client.force_authenticate(user=self.admin_user)
        res = self.client.post('/api/services/', {
            "title": "Landscape Architecture",
            "slug": "landscape-architecture",
            "subtitle": "Outdoor Living & Reflection Pools",
            "description": "Harmonious courtyards and water features.",
            "image": "/images/services/service-architecture.jpg",
            "disciplines": ["Courtyards", "Reflection Pools"],
            "order": 5,
            "is_active": True
        }, format='json')
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)

        # Retrieve by slug
        res = self.client.get('/api/services/landscape-architecture/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data['title'], "Landscape Architecture")

    def test_site_settings_endpoint(self):
        # 1. Public can read
        self.client.force_authenticate(user=None)
        res = self.client.get('/api/settings/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data['data']['studio_name'], "DESIGN TEMPTATION")

        # 2. Public cannot update
        res = self.client.patch('/api/settings/', {"studio_name": "Hacked Name"}, format='json')
        self.assertIn(res.status_code, [status.HTTP_401_UNAUTHORIZED, status.HTTP_403_FORBIDDEN])

        # 3. Admin can update
        self.client.force_authenticate(user=self.admin_user)
        res = self.client.patch('/api/settings/', {"phone": "+91 99999 88888"}, format='json')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data['data']['phone'], "+91 99999 88888")

    @override_settings(DEBUG=True)
    @patch.dict(os.environ, {"CLOUDINARY_CLOUD_NAME": "", "CLOUDINARY_API_KEY": "", "CLOUDINARY_API_SECRET": ""})
    def test_upload_image_returns_absolute_url_and_serves_media(self):
        from django.core.files.uploadedfile import SimpleUploadedFile
        from django.core.files.storage import default_storage

        # Minimal valid 1x1 PNG
        png_bytes = (
            b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01"
            b"\x08\x06\x00\x00\x00\x1f\x15c4\x00\x00\x00\nIDATx\x9cc`\x00\x00\x00"
            b"\x02\x00\x01H\xaf\xa4q\x00\x00\x00\x00IEND\xaeB`\x82"
        )
        uploaded = SimpleUploadedFile("test-project.png", png_bytes, content_type="image/png")

        self.client.force_authenticate(user=self.admin_user)
        res = self.client.post("/api/upload/", {"file": uploaded}, format="multipart")
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        payload = res.json()
        saved_path = f"uploads/{payload['filename']}"
        try:
            self.assertRegex(payload["url"], r"^https?://testserver/media/uploads/")
            with override_settings(DEBUG=False, USE_S3=False):
                media_res = self.client.get(f"/media/{saved_path}")
                try:
                    self.assertEqual(media_res.status_code, status.HTTP_200_OK)
                finally:
                    media_res.close()
        finally:
            if default_storage.exists(saved_path):
                default_storage.delete(saved_path)

    @override_settings(DEBUG=False)
    @patch("core.cloudinary_storage.requests.post")
    @patch.dict(
        os.environ,
        {
            "CLOUDINARY_CLOUD_NAME": "dt-studio",
            "CLOUDINARY_API_KEY": "1234567890",
            "CLOUDINARY_API_SECRET": "test_cloudinary_secret",
        },
    )
    def test_cloudinary_upload_returns_persistent_https_url_and_preserves_response_format(self, mock_post):
        mock_resp = MagicMock()
        mock_resp.status_code = 200
        mock_resp.json.return_value = {
            "secure_url": "https://res.cloudinary.com/dt-studio/image/upload/v1700000000/design-temptation/uploads/living.png",
            "public_id": "design-temptation/uploads/living",
        }
        mock_post.return_value = mock_resp

        uploaded = SimpleUploadedFile("living.png", b"\x89PNG\r\n\x1a\n", content_type="image/png")
        self.client.force_authenticate(user=self.admin_user)
        res = self.client.post("/api/upload/", {"file": uploaded}, format="multipart")

        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        payload = res.json()
        self.assertTrue(payload["success"])
        self.assertEqual(
            payload["url"],
            "https://res.cloudinary.com/dt-studio/image/upload/v1700000000/design-temptation/uploads/living.png",
        )
        self.assertEqual(payload["filename"], "living")
        self.assertEqual(payload["message"], "Image uploaded successfully.")

        mock_post.assert_called_once()
        self.assertEqual(
            mock_post.call_args.args[0],
            "https://api.cloudinary.com/v1_1/dt-studio/image/upload",
        )
        sent_data = mock_post.call_args.kwargs["data"]
        self.assertEqual(sent_data["api_key"], "1234567890")
        self.assertEqual(sent_data["folder"], "design-temptation/uploads")
        self.assertTrue(sent_data["signature"])

    @override_settings(DEBUG=False)
    @patch.dict(os.environ, {"CLOUDINARY_CLOUD_NAME": "", "CLOUDINARY_API_KEY": "", "CLOUDINARY_API_SECRET": ""})
    def test_upload_fails_closed_in_production_when_cloudinary_missing(self):
        uploaded = SimpleUploadedFile("living.png", b"\x89PNG\r\n\x1a\n", content_type="image/png")
        self.client.force_authenticate(user=self.admin_user)
        res = self.client.post("/api/upload/", {"file": uploaded}, format="multipart")

        self.assertEqual(res.status_code, status.HTTP_503_SERVICE_UNAVAILABLE)
        payload = res.json()
        self.assertFalse(payload["success"])
        self.assertIn("Cloudinary", payload["message"])

    @override_settings(DEBUG=True)
    @patch.dict(os.environ, {"CLOUDINARY_CLOUD_NAME": "dt-studio", "CLOUDINARY_API_KEY": "123456", "CLOUDINARY_API_SECRET": ""})
    def test_upload_rejects_partial_cloudinary_configuration(self):
        uploaded = SimpleUploadedFile("living.png", b"\x89PNG\r\n\x1a\n", content_type="image/png")
        self.client.force_authenticate(user=self.admin_user)
        res = self.client.post("/api/upload/", {"file": uploaded}, format="multipart")

        self.assertEqual(res.status_code, status.HTTP_503_SERVICE_UNAVAILABLE)
        payload = res.json()
        self.assertFalse(payload["success"])
        self.assertIn("partially configured", payload["message"])

    @override_settings(DEBUG=False)
    @patch("core.cloudinary_storage.requests.post")
    @patch.dict(
        os.environ,
        {
            "CLOUDINARY_CLOUD_NAME": "dt-studio",
            "CLOUDINARY_API_KEY": "1234567890",
            "CLOUDINARY_API_SECRET": "test_cloudinary_secret",
        },
    )
    def test_cloudinary_upload_failure_returns_502_safely(self, mock_post):
        mock_resp = MagicMock()
        mock_resp.status_code = 500
        mock_post.return_value = mock_resp

        uploaded = SimpleUploadedFile("living.png", b"\x89PNG\r\n\x1a\n", content_type="image/png")
        self.client.force_authenticate(user=self.admin_user)
        res = self.client.post("/api/upload/", {"file": uploaded}, format="multipart")

        self.assertEqual(res.status_code, status.HTTP_502_BAD_GATEWAY)
        payload = res.json()
        self.assertFalse(payload["success"])
        self.assertNotIn("test_cloudinary_secret", payload["message"])
