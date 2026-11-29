from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status
from enquiries.models import ProjectEnquiry

User = get_user_model()

class EnquiryAPIPermissionsTestCase(TestCase):
    def setUp(self):
        self.anonymous_client = APIClient()

        # Existing enquiry in database
        self.enquiry = ProjectEnquiry.objects.create(
            full_name="Aarav Sharma",
            email="aarav.sharma@example.com",
            phone="+91 98765 43210",
            project_type="Interior Design",
            property_type="Apartment",
            project_location="Indiranagar, Bengaluru",
            project_area=2400,
            budget_range="₹25–50 Lakhs",
            requirements="Full interior styling and bespoke woodwork.",
            status="New",
        )

        # Staff user
        self.staff_user = User.objects.create_user(
            username="staff_manager",
            email="manager@designtemptation.com",
            password="SecurePassword123!",
            is_staff=True,
        )
        self.staff_client = APIClient()
        self.staff_client.force_authenticate(user=self.staff_user)

        # Regular non-staff user
        self.regular_user = User.objects.create_user(
            username="regular_client",
            email="regular@example.com",
            password="RegularPassword123!",
            is_staff=False,
        )
        self.regular_client = APIClient()
        self.regular_client.force_authenticate(user=self.regular_user)

    def test_anonymous_can_submit_valid_enquiry(self):
        payload = {
            "full_name": "Priya Nair",
            "email": "priya.nair@example.com",
            "phone": "+91 91234 56789",
            "project_type": "Architecture",
            "property_type": "Villa",
            "project_location": "Whitefield, Bengaluru",
            "requirements": "Architectural drawings and turnkey elevation for a 4BHK duplex.",
        }
        response = self.anonymous_client.post("/api/enquiries/", payload, format="json")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(response.data["success"])
        self.assertTrue(ProjectEnquiry.objects.filter(email="priya.nair@example.com").exists())

    def test_anonymous_can_submit_estimate_request(self):
        payload = {
            "full_name": "Kavya Menon",
            "email": "kavya.menon@example.com",
            "phone": "+91 98765 43210",
            "project_type": "Residential Interior",
            "project_location": "Jayanagar, Bengaluru",
            "project_area": "1850",
            "source": "estimate_request",
        }
        response = self.anonymous_client.post("/api/enquiries/", payload, format="json")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(response.data["success"])
        enquiry = ProjectEnquiry.objects.get(email="kavya.menon@example.com")
        self.assertEqual(enquiry.project_type, "Residential Interior")
        self.assertEqual(enquiry.property_type, "")
        self.assertEqual(enquiry.requirements, "")

    def test_estimate_request_rejects_invalid_indian_mobile(self):
        payload = {
            "full_name": "Kavya Menon",
            "email": "kavya.menon@example.com",
            "phone": "1234567890",
            "project_type": "Commercial Interior",
            "project_location": "MG Road, Bengaluru",
            "source": "estimate_request",
        }
        response = self.anonymous_client.post("/api/enquiries/", payload, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertFalse(response.data["success"])
        self.assertIn("phone", response.data["errors"])

    def test_anonymous_submission_invalid_data_returns_400(self):
        payload = {
            "full_name": "",
            "email": "not-an-email",
            "phone": "123",
            "project_type": "Invalid Type",
            "property_type": "Villa",
            "project_location": "",
            "requirements": "Short",
        }
        response = self.anonymous_client.post("/api/enquiries/", payload, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertFalse(response.data["success"])
        self.assertIn("full_name", response.data["errors"])
        self.assertIn("email", response.data["errors"])

    def test_anonymous_cannot_list_enquiries(self):
        """Customer PII must never be publicly accessible via list endpoint."""
        response = self.anonymous_client.get("/api/enquiries/")
        self.assertIn(response.status_code, [status.HTTP_401_UNAUTHORIZED, status.HTTP_403_FORBIDDEN])

    def test_anonymous_cannot_retrieve_enquiry_detail(self):
        """Customer PII must never be publicly accessible via detail endpoint."""
        response = self.anonymous_client.get(f"/api/enquiries/{self.enquiry.id}/")
        self.assertIn(response.status_code, [status.HTTP_401_UNAUTHORIZED, status.HTTP_403_FORBIDDEN])

    def test_anonymous_cannot_modify_or_delete_enquiry(self):
        patch_res = self.anonymous_client.patch(
            f"/api/enquiries/{self.enquiry.id}/",
            {"status": "Rejected"},
            format="json"
        )
        self.assertIn(patch_res.status_code, [status.HTTP_401_UNAUTHORIZED, status.HTTP_403_FORBIDDEN])

        del_res = self.anonymous_client.delete(f"/api/enquiries/{self.enquiry.id}/")
        self.assertIn(del_res.status_code, [status.HTTP_401_UNAUTHORIZED, status.HTTP_403_FORBIDDEN])
        self.assertTrue(ProjectEnquiry.objects.filter(id=self.enquiry.id).exists())

    def test_regular_user_cannot_access_enquiries(self):
        response = self.regular_client.get("/api/enquiries/")
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_staff_user_can_list_and_update_enquiry_status(self):
        list_res = self.staff_client.get("/api/enquiries/")
        self.assertEqual(list_res.status_code, status.HTTP_200_OK)
        self.assertTrue(len(list_res.data) >= 1)

        patch_res = self.staff_client.patch(
            f"/api/enquiries/{self.enquiry.id}/",
            {"status": "Contacted"},
            format="json"
        )
        self.assertEqual(patch_res.status_code, status.HTTP_200_OK)
        self.enquiry.refresh_from_db()
        self.assertEqual(self.enquiry.status, "Contacted")

    def test_enquiry_source_persistence_and_fallback(self):
        # Historical / default source is 'website'
        self.assertEqual(self.enquiry.source, "website")

        # Valid source values persist properly
        contact_payload = {
            "full_name": "Rohan Verma",
            "email": "rohan.verma@example.com",
            "phone": "+91 98765 01234",
            "project_type": "Interior Design",
            "property_type": "Apartment",
            "project_location": "Koramangala, Bengaluru",
            "requirements": "Complete 3BHK interior design and execution.",
            "source": "contact_page",
        }
        res_valid = self.anonymous_client.post("/api/enquiries/", contact_payload, format="json")
        self.assertEqual(res_valid.status_code, status.HTTP_201_CREATED)
        rohan = ProjectEnquiry.objects.get(email="rohan.verma@example.com")
        self.assertEqual(rohan.source, "contact_page")

        # Invalid/unknown source safely normalizes to 'other' without breaking submission
        unknown_payload = {
            "full_name": "Meera Iyer",
            "email": "meera.iyer@example.com",
            "phone": "+91 98765 05678",
            "project_type": "Architecture",
            "property_type": "Villa",
            "project_location": "Sarjapur, Bengaluru",
            "requirements": "Custom villa architectural concept and interiors.",
            "source": "unrecognized_campaign_tag",
        }
        res_unknown = self.anonymous_client.post("/api/enquiries/", unknown_payload, format="json")
        self.assertEqual(res_unknown.status_code, status.HTTP_201_CREATED)
        meera = ProjectEnquiry.objects.get(email="meera.iyer@example.com")
        self.assertEqual(meera.source, "other")
