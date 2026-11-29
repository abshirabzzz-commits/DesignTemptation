from rest_framework import serializers
from .models import ProjectEnquiry
import os
import re

class ProjectEnquirySerializer(serializers.ModelSerializer):
    source = serializers.CharField(required=False, allow_blank=True, max_length=50)

    class Meta:
        model = ProjectEnquiry
        fields = [
            'id',
            'full_name',
            'email',
            'phone',
            'project_type',
            'property_type',
            'project_location',
            'project_area',
            'budget_range',
            'requirements',
            'reference_images',
            'status',
            'source',
            'created_at',
        ]
        read_only_fields = ['id', 'created_at']
        extra_kwargs = {
            'property_type': {'required': False, 'allow_blank': True},
            'requirements': {'required': False, 'allow_blank': True},
            'source': {'required': False, 'allow_blank': True},
        }

    def validate_source(self, value):
        valid_keys = {choice[0] for choice in ProjectEnquiry.SOURCE_CHOICES}
        cleaned = (value or '').strip().lower()
        if not cleaned:
            return 'website'
        return cleaned if cleaned in valid_keys else 'other'

    def create(self, validated_data):
        # Force default 'New' status on public submission
        validated_data['status'] = 'New'
        return super().create(validated_data)

    def validate_full_name(self, value):
        if not value or not value.strip():
            raise serializers.ValidationError("Full name is required.")
        return value.strip()

    def validate_email(self, value):
        if not value or not value.strip():
            raise serializers.ValidationError("Email address is required.")
        return value.strip().lower()

    def validate_phone(self, value):
        digits = re.sub(r'\D', '', value)
        if len(digits) < 10 or len(digits) > 15:
            raise serializers.ValidationError("Please provide a valid phone or WhatsApp number (minimum 10 digits).")
        return value.strip()

    def validate_project_location(self, value):
        if not value or not value.strip():
            raise serializers.ValidationError("Project location is required.")
        return value.strip()

    def validate(self, attrs):
        if self.partial:
            return attrs

        is_estimate_request = (
            isinstance(self.initial_data, dict)
            and self.initial_data.get('source') == 'estimate_request'
        )
        if not is_estimate_request:
            if not (attrs.get('property_type') or '').strip():
                raise serializers.ValidationError({
                    'property_type': ['Please select a valid property type.']
                })
            req = (attrs.get('requirements') or '').strip()
            if len(req) < 10:
                raise serializers.ValidationError({
                    'requirements': ['Please describe your project requirements (minimum 10 characters).']
                })
            attrs['requirements'] = req
        else:
            # Validate Indian mobile number for estimate requests
            raw_phone = attrs.get('phone', '')
            digits = re.sub(r'\D', '', raw_phone)
            if len(digits) == 11 and digits.startswith('0'):
                digits = digits[1:]
            elif len(digits) == 12 and digits.startswith('91'):
                digits = digits[2:]
            if not re.match(r'^[6-9]\d{9}$', digits):
                raise serializers.ValidationError({
                    'phone': ['Please enter a valid 10-digit Indian mobile number (starting with 6–9).']
                })
            attrs['requirements'] = (attrs.get('requirements') or '').strip()
            attrs['property_type'] = (attrs.get('property_type') or '').strip()

        return attrs

    def validate_reference_images(self, value):
        if value:
            ext = os.path.splitext(value.name)[1].lower()
            valid_extensions = ['.jpg', '.jpeg', '.png', '.webp']
            if ext not in valid_extensions:
                raise serializers.ValidationError("Only JPG, JPEG, PNG, and WEBP image formats are allowed.")
            if value.size > 15 * 1024 * 1024:
                raise serializers.ValidationError("Reference image file size cannot exceed 15MB.")
        return value
