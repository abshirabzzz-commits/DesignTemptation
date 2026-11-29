from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status

User = get_user_model()

class CustomerSecurityAndWorkflowTestCase(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.customer = User.objects.create_user(
            username="customer_audit@designtemptation.com",
            email="customer_audit@designtemptation.com",
            password="SecureCustomerPassword123!",
            first_name="Aria",
            last_name="Shah"
        )
        self.admin = User.objects.create_superuser(
            username="admin_audit@designtemptation.com",
            email="admin_audit@designtemptation.com",
            password="SecureAdminPassword123!",
            first_name="Admin",
            last_name="Director"
        )

    def test_removed_ecommerce_endpoints_return_404(self):
        self.client.force_authenticate(user=self.customer)
        for endpoint in ["/api/products/", "/api/cart/", "/api/wishlist/", "/api/orders/"]:
            res = self.client.get(endpoint)
            self.assertEqual(res.status_code, status.HTTP_404_NOT_FOUND)

    def test_google_auth_endpoint_validation(self):
        # 1. Empty credential rejected with 400
        res = self.client.post("/api/auth/google/", {"credential": ""}, format="json")
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)

        # 2. Malformed token rejected
        res = self.client.post("/api/auth/google/", {"credential": "not.a.valid.jwt"}, format="json")
        self.assertIn(res.status_code, [status.HTTP_400_BAD_REQUEST, status.HTTP_401_UNAUTHORIZED])
