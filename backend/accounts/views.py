from rest_framework import status, permissions
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.authtoken.models import Token
from django.contrib.auth import get_user_model
from django.contrib.auth.tokens import default_token_generator
from django.utils.http import urlsafe_base64_encode
from django.utils.encoding import force_bytes
from django.conf import settings
from .serializers import (
    UserSerializer,
    RegisterSerializer,
    LoginSerializer,
    GoogleAuthSerializer,
    ProfileUpdateSerializer,
    PasswordResetRequestSerializer,
    PasswordResetConfirmSerializer,
)

User = get_user_model()

class RegisterView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(
                {
                    "success": False,
                    "errors": serializer.errors,
                    "message": "Registration failed. Please check the provided information."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        user = serializer.save()
        token, _ = Token.objects.get_or_create(user=user)
        return Response(
            {
                "success": True,
                "token": token.key,
                "user": UserSerializer(user).data,
                "message": "Your Design Temptation account has been created."
            },
            status=status.HTTP_201_CREATED
        )


class LoginView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(
                {
                    "success": False,
                    "errors": serializer.errors,
                    "message": "Invalid email or password."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        user = serializer.validated_data['user']
        token, _ = Token.objects.get_or_create(user=user)
        return Response(
            {
                "success": True,
                "token": token.key,
                "user": UserSerializer(user).data,
                "message": "Welcome back."
            },
            status=status.HTTP_200_OK
        )


class GoogleAuthView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = GoogleAuthSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(
                {
                    "success": False,
                    "errors": serializer.errors,
                    "message": "Google credential token is required."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        credential = serializer.validated_data['credential']

        # Basic JWT format check
        if not credential or len(credential.split('.')) != 3:
            return Response(
                {"success": False, "message": "Invalid Google token format."},
                status=status.HTTP_400_BAD_REQUEST
            )

        google_client_id = (getattr(settings, 'GOOGLE_CLIENT_ID', '') or '').strip()

        # Fail closed in production if Google OAuth Client ID is not configured
        if not settings.DEBUG and not google_client_id:
            return Response(
                {
                    "success": False,
                    "message": "Google authentication is not configured on the server."
                },
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )

        try:
            from google.oauth2 import id_token
            from google.auth.transport import requests as google_requests
            from google.auth.exceptions import GoogleAuthError

            request_adapter = google_requests.Request()
            idinfo = id_token.verify_oauth2_token(
                credential,
                request_adapter,
                google_client_id if google_client_id else None
            )

            # Enforce explicit audience match whenever Client ID is configured
            if google_client_id and idinfo.get('aud') != google_client_id:
                return Response(
                    {"success": False, "message": "Invalid Google token audience."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            # Validate issuer
            if idinfo.get('iss') not in ['accounts.google.com', 'https://accounts.google.com']:
                return Response(
                    {"success": False, "message": "Invalid Google token issuer."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            # Validate email verification
            if not idinfo.get('email_verified', False):
                return Response(
                    {"success": False, "message": "Google email address is not verified."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            email = idinfo.get('email', '').strip().lower()
            if not email:
                return Response(
                    {"success": False, "message": "Unable to extract email from Google identity."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            given_name = idinfo.get('given_name', '')
            family_name = idinfo.get('family_name', '')

            # Check if user already exists
            user = User.objects.filter(email__iexact=email).first()
            if not user:
                # Fallback to username
                user = User.objects.filter(username__iexact=email).first()

            if not user:
                # Create new customer account with verified Google identity
                user = User.objects.create_user(
                    username=email,
                    email=email,
                    first_name=given_name,
                    last_name=family_name
                )
                user.set_unusable_password()
                user.save()
            else:
                # Update names if empty
                updated = False
                if not user.first_name and given_name:
                    user.first_name = given_name
                    updated = True
                if not user.last_name and family_name:
                    user.last_name = family_name
                    updated = True
                if updated:
                    user.save(update_fields=['first_name', 'last_name'])

            token, _ = Token.objects.get_or_create(user=user)
            return Response(
                {
                    "success": True,
                    "token": token.key,
                    "user": UserSerializer(user).data,
                    "message": "Signed in with Google."
                },
                status=status.HTTP_200_OK
            )

        except (ValueError, GoogleAuthError):
            return Response(
                {
                    "success": False,
                    "message": "Google authentication failed. Please try signing in again."
                },
                status=status.HTTP_400_BAD_REQUEST
            )
        except Exception:
            return Response(
                {
                    "success": False,
                    "message": "Google authentication verification service error."
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class LogoutView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        # Invalidate current user auth token
        Token.objects.filter(user=request.user).delete()
        return Response(
            {
                "success": True,
                "message": "Signed out successfully."
            },
            status=status.HTTP_200_OK
        )


class CurrentUserView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        return Response(
            {
                "success": True,
                "user": UserSerializer(request.user).data
            },
            status=status.HTTP_200_OK
        )


class ProfileView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        return Response(
            {
                "success": True,
                "user": UserSerializer(request.user).data
            },
            status=status.HTTP_200_OK
        )

    def patch(self, request):
        serializer = ProfileUpdateSerializer(data=request.data, partial=True)
        if not serializer.is_valid():
            return Response(
                {
                    "success": False,
                    "errors": serializer.errors,
                    "message": "Profile update validation failed."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        updated_user = serializer.update(request.user, serializer.validated_data)
        return Response(
            {
                "success": True,
                "user": UserSerializer(updated_user).data,
                "message": "Your profile information has been updated."
            },
            status=status.HTTP_200_OK
        )


class PasswordResetRequestView(APIView):
    permission_classes = [permissions.AllowAny]

    def get_throttles(self):
        from .throttles import PasswordResetRequestThrottle
        return [PasswordResetRequestThrottle()]

    def _get_client_ip(self, request):
        xff = request.META.get('HTTP_X_FORWARDED_FOR')
        if xff:
            return xff.split(',')[0].strip()
        return request.META.get('REMOTE_ADDR')

    def post(self, request):
        import logging
        from django.db import DatabaseError
        from .models import PasswordResetToken
        from .email import send_password_reset_email, RESET_EXPIRY_MINUTES

        logger = logging.getLogger(__name__)

        serializer = PasswordResetRequestSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(
                {"success": False, "errors": serializer.errors},
                status=status.HTTP_400_BAD_REQUEST
            )

        email = serializer.validated_data['email']
        user = User.objects.filter(email__iexact=email).first()

        if user and user.is_active:
            try:
                _, raw_token = PasswordResetToken.create_for_user(
                    user,
                    expiry_minutes=RESET_EXPIRY_MINUTES,
                    ip_address=self._get_client_ip(request),
                )
            except DatabaseError:
                logger.error("Database error while creating password reset token (check pending migrations).")
                return Response(
                    {
                        "success": False,
                        "message": "Password reset service is temporarily unavailable. Please try again shortly."
                    },
                    status=status.HTTP_503_SERVICE_UNAVAILABLE
                )

            uid = urlsafe_base64_encode(force_bytes(user.pk))
            try:
                sent, err_code = send_password_reset_email(
                    user,
                    uid,
                    raw_token,
                    expiry_minutes=RESET_EXPIRY_MINUTES,
                    request=request,
                )
                if not sent:
                    logger.warning("Password reset email not delivered (reason=%s).", err_code)
            except Exception:
                logger.warning("Unexpected error while dispatching password reset email.")

        # Return standardized message preventing user enumeration
        return Response(
            {
                "success": True,
                "message": "If an account exists with this email address, password reset instructions will be sent shortly."
            },
            status=status.HTTP_200_OK
        )


class PasswordResetConfirmView(APIView):
    permission_classes = [permissions.AllowAny]

    def get_throttles(self):
        from .throttles import PasswordResetConfirmThrottle
        return [PasswordResetConfirmThrottle()]

    def post(self, request):
        serializer = PasswordResetConfirmSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(
                {"success": False, "errors": serializer.errors},
                status=status.HTTP_400_BAD_REQUEST
            )

        user = serializer.validated_data['user']
        reset_token = serializer.validated_data['reset_token']
        new_password = serializer.validated_data['new_password']

        user.set_password(new_password)
        user.save()

        # Mark token used (single-use enforcement)
        reset_token.mark_used()

        # Invalidate all existing DRF auth tokens for this user
        Token.objects.filter(user=user).delete()

        return Response(
            {
                "success": True,
                "is_staff": bool(user.is_staff),
                "message": "Password reset successful. Please sign in with your new password."
            },
            status=status.HTTP_200_OK
        )


from django.db.models import Q
from .serializers import CustomerAdminSerializer

class AdminCustomerListView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def get(self, request):
        search_query = request.query_params.get('search', '').strip()
        include_staff = request.query_params.get('include_staff', '').lower() in ('true', '1')
        users = User.objects.all().select_related('customer_profile').order_by('-date_joined')
        if not include_staff:
            users = users.filter(is_staff=False, is_superuser=False)

        if search_query:
            users = users.filter(
                Q(email__icontains=search_query) |
                Q(first_name__icontains=search_query) |
                Q(last_name__icontains=search_query) |
                Q(customer_profile__phone__icontains=search_query) |
                Q(customer_profile__city__icontains=search_query)
            )

        serializer = CustomerAdminSerializer(users, many=True)
        return Response({
            "success": True,
            "count": users.count(),
            "data": serializer.data
        })


class AdminCustomerDetailView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def get(self, request, pk):
        user = User.objects.filter(pk=pk).select_related('customer_profile').first()
        if not user:
            return Response({"success": False, "message": "Customer not found."}, status=status.HTTP_404_NOT_FOUND)

        serializer = CustomerAdminSerializer(user)

        return Response({
            "success": True,
            "data": serializer.data,
        })


class AdminDashboardOverviewView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def get(self, request):
        from django.db import OperationalError, ProgrammingError
        from projects.models import Project
        from enquiries.models import ProjectEnquiry
        from enquiries.serializers import ProjectEnquirySerializer
        from services.models import Service
        from reviews.models import Review

        total_projects = Project.objects.count()
        total_enquiries = ProjectEnquiry.objects.count()
        pending_enquiries = ProjectEnquiry.objects.filter(status='New').count()
        total_customers = User.objects.filter(is_staff=False, is_superuser=False).count()
        total_active_services = Service.objects.filter(is_active=True).count()
        total_reviews = Review.objects.count()
        pending_reviews = Review.objects.filter(is_approved=False).count()

        # Recent 5 Enquiries (with graceful fallback if migration 0004 `source` is not yet applied)
        try:
            recent_enquiries_qs = list(ProjectEnquiry.objects.order_by('-created_at')[:5])
            recent_enquiries_data = ProjectEnquirySerializer(recent_enquiries_qs, many=True).data
        except (OperationalError, ProgrammingError):
            recent_enquiries_qs = list(
                ProjectEnquiry.objects.defer('source').order_by('-created_at')[:5]
            )
            recent_enquiries_data = [
                {
                    "id": e.id,
                    "full_name": e.full_name,
                    "email": e.email,
                    "phone": e.phone,
                    "project_type": e.project_type,
                    "property_type": e.property_type,
                    "project_location": e.project_location,
                    "project_area": str(e.project_area) if e.project_area is not None else None,
                    "budget_range": e.budget_range,
                    "requirements": e.requirements,
                    "reference_images": e.reference_images.url if e.reference_images else None,
                    "status": e.status,
                    "source": "website",
                    "created_at": e.created_at.isoformat(),
                }
                for e in recent_enquiries_qs
            ]

        # Recent activity timeline
        activities = []
        for e in recent_enquiries_qs:
            activities.append({
                "id": f"enquiry-{e.id}",
                "type": "enquiry",
                "title": f"Enquiry from {e.full_name}",
                "description": f"Interest in {e.project_type} ({e.property_type}) in {e.project_location}",
                "timestamp": e.created_at.isoformat(),
                "status": e.status,
            })

        # Sort activities descending by timestamp
        activities.sort(key=lambda x: x["timestamp"], reverse=True)

        return Response({
            "success": True,
            "stats": {
                "total_projects": total_projects,
                "total_enquiries": total_enquiries,
                "pending_enquiries": pending_enquiries,
                "total_customers": total_customers,
                "total_active_services": total_active_services,
                "total_reviews": total_reviews,
                "pending_reviews": pending_reviews,
            },
            "recent_enquiries": recent_enquiries_data,
            "recent_activities": activities[:8],
        })
