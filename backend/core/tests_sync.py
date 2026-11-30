from io import StringIO
from django.contrib.auth import get_user_model
from django.core.management import call_command
from django.test import TestCase
from rest_framework.authtoken.models import Token
from enquiries.models import ProjectEnquiry
from projects.models import Project, ProjectImage
from reviews.models import Review
from core.management.commands.sync_production_content import (
    LEGACY_SAMPLE_PROJECT_SLUGS,
    LEGACY_SAMPLE_REVIEW_NAMES,
)

User = get_user_model()


class SyncProductionContentTestCase(TestCase):
    def setUp(self):
        # Seed legacy sample projects (6)
        for idx, slug in enumerate(LEGACY_SAMPLE_PROJECT_SLUGS):
            proj = Project.objects.create(
                slug=slug,
                title=f"Sample Project {idx + 1}",
                location="Sample Location",
                category="Interior Design",
                short_description="Sample",
                description="Sample description",
                cover_image="/images/projects/project-01.jpg",
                featured=True,
            )
            ProjectImage.objects.create(project=proj, image_url="/images/projects/project-01.jpg", order=0)

        # Seed legacy sample reviews (6)
        for name in LEGACY_SAMPLE_REVIEW_NAMES:
            Review.objects.create(
                client_name=name,
                quote="Sample quote",
                rating=5,
                project_type="Private Commission",
                location="Sample City",
                year="2025",
                is_approved=True,
                is_featured=True,
            )

        # Seed unrelated genuine records & accounts/enquiries that must be preserved
        self.customer = User.objects.create_user(
            username="client@example.com",
            email="client@example.com",
            password="StrongClientPassword123!",
        )
        self.token, _ = Token.objects.get_or_create(user=self.customer)
        self.enquiry = ProjectEnquiry.objects.create(
            full_name="Test Client",
            email="client@example.com",
            phone="+91 9000000000",
            project_type="Residential Interior",
            project_location="Bengaluru",
        )
        self.custom_project = Project.objects.create(
            slug="indiranagar-custom-loft",
            title="Custom Genuine Loft",
            location="Indiranagar, Bengaluru",
            category="Interior Design",
            short_description="Genuine custom project",
            description="Genuine custom description",
            cover_image="/images/projects/chevron-walnut-01.jpg",
            featured=False,
        )
        self.custom_review = Review.objects.create(
            client_name="Verified Custom Client",
            quote="Authentic custom client review",
            rating=5,
            project_type="Verified Homeowner",
            location="Bengaluru",
            year="2025",
            is_approved=True,
            is_featured=False,
        )

    def test_sync_removes_only_legacy_samples_and_is_idempotent(self):
        self.assertEqual(Project.objects.count(), 7)  # 6 legacy + 1 custom
        self.assertEqual(Review.objects.count(), 7)   # 6 legacy + 1 custom

        out1 = StringIO()
        call_command("sync_production_content", stdout=out1)

        # 3 genuine projects + 1 preserved custom project = 4
        self.assertEqual(Project.objects.count(), 4)
        for slug in LEGACY_SAMPLE_PROJECT_SLUGS:
            self.assertFalse(Project.objects.filter(slug=slug).exists())
        for slug in ("chevron-walnut-residence", "japandi-oak-sanctuary", "cerulean-walnut-flat"):
            self.assertTrue(Project.objects.filter(slug=slug).exists())
        self.assertTrue(Project.objects.filter(slug="indiranagar-custom-loft").exists())

        # Gallery images: 6 + 9 + 7 = 22
        self.assertEqual(ProjectImage.objects.count(), 22)

        # 11 genuine Google reviews + 1 preserved custom review = 12
        self.assertEqual(Review.objects.count(), 12)
        for name in LEGACY_SAMPLE_REVIEW_NAMES:
            self.assertFalse(Review.objects.filter(client_name=name).exists())
        self.assertTrue(Review.objects.filter(client_name="Gayathri Suresh").exists())
        self.assertTrue(Review.objects.filter(client_name="Shaik Mujeebshah").exists())
        self.assertTrue(Review.objects.filter(client_name="Verified Custom Client").exists())

        # Unrelated records untouched
        self.assertEqual(User.objects.filter(email="client@example.com").count(), 1)
        self.assertTrue(Token.objects.filter(key=self.token.key).exists())
        self.assertEqual(ProjectEnquiry.objects.count(), 1)

        # Repeat execution must not create duplicates
        call_command("sync_production_content", stdout=StringIO())
        call_command("sync_production_content", stdout=StringIO())
        self.assertEqual(Project.objects.count(), 4)
        self.assertEqual(ProjectImage.objects.count(), 22)
        self.assertEqual(Review.objects.count(), 12)

    def test_seed_content_uses_genuine_reviews_on_empty_db(self):
        Review.objects.all().delete()
        call_command("seed_content", stdout=StringIO())
        self.assertEqual(Review.objects.count(), 11)
        for name in LEGACY_SAMPLE_REVIEW_NAMES:
            self.assertFalse(Review.objects.filter(client_name=name).exists())
        self.assertTrue(Review.objects.filter(client_name="Gayathri Suresh").exists())
