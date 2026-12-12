from django.conf import settings
from django.http import JsonResponse
from django.db import connection
from django.views.decorators.csrf import csrf_exempt
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAdminUser
from django.core.files.storage import default_storage
import os
import uuid

from .cloudinary_storage import get_cloudinary_config, upload_image_to_cloudinary

def health_check(request):
    """
    Lightweight, unauthenticated health-check endpoint for Render and monitoring services.
    Verifies service status and database connectivity without exposing secrets, hostnames,
    credentials, or internal stack traces.
    """
    db_ok = True
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
    except Exception:
        db_ok = False

    status_str = "healthy" if db_ok else "degraded"
    http_status = 200 if db_ok else 503

    return JsonResponse(
        {
            "status": status_str,
            "database": "connected" if db_ok else "disconnected",
            "service": "design-temptation-backend",
        },
        status=http_status
    )

@api_view(['POST'])
@permission_classes([IsAdminUser])
def upload_image(request):
    """
    Staff-only secure file upload endpoint for project and service imagery.
    Saves file to media storage and returns accessible URL.
    """
    uploaded_file = request.FILES.get('file') or request.FILES.get('image')
    if not uploaded_file:
        return JsonResponse({"success": False, "message": "No image file provided in upload request."}, status=400)

    # 10 MB limit
    if uploaded_file.size > 10 * 1024 * 1024:
        return JsonResponse({"success": False, "message": "File exceeds maximum size limit of 10MB."}, status=400)

    content_type = getattr(uploaded_file, 'content_type', '')
    allowed_types = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif']
    if content_type and content_type.lower() not in allowed_types:
        return JsonResponse({"success": False, "message": "Unsupported file format. Please upload JPEG, PNG, WEBP, or AVIF image."}, status=400)

    config, config_status = get_cloudinary_config()
    if config is not None:
        secure_url, cloud_filename, upload_err = upload_image_to_cloudinary(uploaded_file)
        if upload_err or not secure_url:
            return JsonResponse(
                {"success": False, "message": "Failed to upload image to cloud storage. Please try again."},
                status=502,
            )
        return JsonResponse({
            "success": True,
            "url": secure_url,
            "filename": cloud_filename or os.path.basename(uploaded_file.name),
            "message": "Image uploaded successfully."
        }, status=201)

    if config_status == "INCOMPLETE_CONFIGURATION":
        return JsonResponse(
            {
                "success": False,
                "message": "Cloudinary image storage is partially configured. Please set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.",
            },
            status=503,
        )

    if not settings.DEBUG:
        return JsonResponse(
            {
                "success": False,
                "message": "Image storage is not configured on the server. Please configure Cloudinary credentials.",
            },
            status=503,
        )

    safe_filename = f"uploads/{uuid.uuid4().hex[:12]}_{os.path.basename(uploaded_file.name).replace(' ', '_')}"

    saved_path = default_storage.save(safe_filename, uploaded_file)
    file_url = default_storage.url(saved_path)
    if file_url.startswith('/'):
        file_url = request.build_absolute_uri(file_url)
        if file_url.startswith('http://') and (
            request.headers.get('X-Forwarded-Proto', '').lower() == 'https'
            or not os.environ.get('DJANGO_DEBUG', 'False').lower() in ('true', '1', 'yes')
        ):
            file_url = 'https://' + file_url[len('http://'):]

    return JsonResponse({
        "success": True,
        "url": file_url,
        "filename": os.path.basename(saved_path),
        "message": "Image uploaded successfully."
    }, status=201)
