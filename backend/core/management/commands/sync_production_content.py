from django.core.management.base import BaseCommand
from django.db import transaction
from projects.models import Project, ProjectImage
from projects.management.commands.seed_projects import INITIAL_PROJECTS
from reviews.models import Review

LEGACY_SAMPLE_PROJECT_SLUGS = [
    "colonnade-pavilion",
    "atrium-house",
    "contemporary-villa",
    "artisan-atelier-residence",
    "olive-grove-residence",
    "fluted-oak-gallery",
]

LEGACY_SAMPLE_REVIEW_NAMES = [
    "Elena & Marcus Vance",
    "David & Claire Sterling",
    "Julian Thorne",
    "Sofia Al-Mansoor",
    "Henrik Lindqvist",
    "Beatrice Fontaine",
]

GENUINE_GOOGLE_REVIEWS = [
    {
        "client_name": "Gayathri Suresh",
        "quote": "I wanted to thank Design Temptation team for the excellent finish and work done for my flat. Designer Rafeek was very responsive. He accepted all customising request and very humble person to work with. He made sure to meet all our expectations.",
        "rating": 5,
        "project_type": "Verified Homeowner",
        "location": "Bengaluru",
        "year": "a year ago",
        "is_approved": True,
        "is_featured": True,
    },
    {
        "client_name": "Naseem K",
        "quote": "I am extremely delighted with the interior design work done for my home. The team perfectly understood my requirements and transformed my ideas into reality with a beautiful balance of elegance and functionality. Every detail, from the craftsmanship to spatial harmony, was attended to with care.",
        "rating": 5,
        "project_type": "Verified Homeowner",
        "location": "Bengaluru",
        "year": "a year ago",
        "is_approved": True,
        "is_featured": True,
    },
    {
        "client_name": "Konda Sivanarayana",
        "quote": "With tight deadlines rafeeq delivered this project on time, it turned out really good. Appreciated the rafeeq efforts",
        "rating": 5,
        "project_type": "Verified Client",
        "location": "Bengaluru",
        "year": "4 months ago",
        "is_approved": True,
        "is_featured": True,
    },
    {
        "client_name": "Vijay Hosanna",
        "quote": "Wonderful team, communication was smooth, Great finishing, i think the best interiors in varthur, Bangalore, thank rafeek and team",
        "rating": 5,
        "project_type": "Verified Client",
        "location": "Varthur, Bengaluru",
        "year": "9 months ago",
        "is_approved": True,
        "is_featured": True,
    },
    {
        "client_name": "Prashanth G",
        "quote": "The designers actively listened to our ideas and feedback and incorporated them in the design process. The designs presented were consistently innovative and reflect our needs and style preferences. When it came to execution, it was done with impeccable precision and quality.",
        "rating": 5,
        "project_type": "Verified Homeowner",
        "location": "Bengaluru",
        "year": "a year ago",
        "is_approved": True,
        "is_featured": True,
    },
    {
        "client_name": "Jafar Ali",
        "quote": "You people did an excellent job helping us find interior design company from our city! We contacted few ourselves but quotes we received from your designers were far better! Our project is still in progress, so I can't give you my final note, but so far, our communication and cooperation is great!",
        "rating": 5,
        "project_type": "Verified Client",
        "location": "Bengaluru",
        "year": "a year ago",
        "is_approved": True,
        "is_featured": True,
    },
    {
        "client_name": "Hijas Haneefa",
        "quote": "Thanks to entire team of Design Temptation interiors for interiors done in our new home. We are really happy with output. Definitely best decision we made by choosing Design Temptation Interior over Livspace and Others.We had great experience with their execution.",
        "rating": 5,
        "project_type": "Verified Homeowner",
        "location": "Bengaluru",
        "year": "a year ago",
        "is_approved": True,
        "is_featured": True,
    },
    {
        "client_name": "Anwar Sadiq",
        "quote": "Thanks to entire team of Design Temptation interiors for interiors done in our new home. We are really happy with output. They do all end to end works for your home and guide you with selection of your like based on your budget. Definitely recommend for good quality interior work.",
        "rating": 5,
        "project_type": "Verified Homeowner",
        "location": "Bengaluru",
        "year": "a year ago",
        "is_approved": True,
        "is_featured": True,
    },
    {
        "client_name": "GILNA T PRAGITH",
        "quote": "Design Temptation helped us create elegant, budget-friendly interiors for our home in Varthur, Bangalore. They accepted our ideas, guided us thoughtfully, and delivered a beautiful home. The team is cooperative, approachable, and always available. Highly recommend them without a second thought!",
        "rating": 5,
        "project_type": "Verified Homeowner",
        "location": "Varthur, Bengaluru",
        "year": "a year ago",
        "is_approved": True,
        "is_featured": True,
    },
    {
        "client_name": "Fahma Fahma",
        "quote": "Great experience with Design Temptation, they did my bedroom design, it was a small project with less than 1.5 lakh, without any hesitation they took my project even it was small as per their scope. Thank you team for doing my project. And wish you luck for your future.",
        "rating": 5,
        "project_type": "Verified Client",
        "location": "Bengaluru",
        "year": "a year ago",
        "is_approved": True,
        "is_featured": True,
    },
    {
        "client_name": "Shaik Mujeebshah",
        "quote": "Thanks to Design Temptation to meet our requirements in very short time.",
        "rating": 5,
        "project_type": "Verified Client",
        "location": "Bengaluru",
        "year": "8 months ago",
        "is_approved": True,
        "is_featured": True,
    },
]


class Command(BaseCommand):
    help = (
        "Idempotently synchronize the 3 verified genuine projects and 11 genuine "
        "Google reviews while removing only the 6 legacy sample projects and 6 legacy sample reviews."
    )

    def handle(self, *args, **options):
        with transaction.atomic():
            before_projects = Project.objects.count()
            before_reviews = Review.objects.count()

            # 1. Remove only the 6 confirmed legacy sample projects
            deleted_projects_count, _ = Project.objects.filter(
                slug__in=LEGACY_SAMPLE_PROJECT_SLUGS
            ).delete()

            # 2. Sync the 3 verified genuine projects and their galleries
            created_projects = 0
            updated_projects = 0
            for item in INITIAL_PROJECTS:
                item_data = dict(item)
                gallery_urls = item_data.pop("gallery", [])
                project, created = Project.objects.update_or_create(
                    slug=item_data["slug"],
                    defaults=item_data,
                )
                if created:
                    created_projects += 1
                else:
                    updated_projects += 1

                project.gallery_images.all().delete()
                for idx, img_url in enumerate(gallery_urls):
                    ProjectImage.objects.create(
                        project=project,
                        image_url=img_url,
                        caption=f"{project.title} detail photograph 0{idx + 1}",
                        order=idx,
                    )

            # 3. Remove only the 6 confirmed legacy sample reviews
            deleted_reviews_count, _ = Review.objects.filter(
                client_name__in=LEGACY_SAMPLE_REVIEW_NAMES
            ).delete()

            # 4. Sync the 11 genuine Google reviews idempotently without duplicates
            created_reviews = 0
            updated_reviews = 0
            for rev in GENUINE_GOOGLE_REVIEWS:
                existing_qs = Review.objects.filter(
                    client_name__iexact=rev["client_name"]
                ).order_by("id")
                existing = existing_qs.first()
                if existing:
                    for field, value in rev.items():
                        setattr(existing, field, value)
                    existing.save()
                    # Clean up any duplicate rows for this same genuine reviewer
                    extra_ids = list(existing_qs.values_list("id", flat=True)[1:])
                    if extra_ids:
                        Review.objects.filter(id__in=extra_ids).delete()
                    updated_reviews += 1
                else:
                    Review.objects.create(**rev)
                    created_reviews += 1

            after_projects = Project.objects.count()
            after_reviews = Review.objects.count()

        self.stdout.write(
            self.style.SUCCESS(
                f"Projects: {before_projects} -> {after_projects} "
                f"(created={created_projects}, updated={updated_projects}, legacy_removed={deleted_projects_count})"
            )
        )
        self.stdout.write(
            self.style.SUCCESS(
                f"Reviews: {before_reviews} -> {after_reviews} "
                f"(created={created_reviews}, updated={updated_reviews}, legacy_removed={deleted_reviews_count})"
            )
        )
