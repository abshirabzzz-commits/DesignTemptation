from django.core.management.base import BaseCommand
from reviews.models import Review
from services.models import Service
from site_settings.models import SiteSetting
from core.management.commands.sync_production_content import GENUINE_GOOGLE_REVIEWS

class Command(BaseCommand):
    help = "Seeds initial Reviews, Services, and Website Settings if not present"

    def handle(self, *args, **options):
        if Review.objects.count() == 0:
            for r in GENUINE_GOOGLE_REVIEWS:
                Review.objects.create(**r)
            self.stdout.write(self.style.SUCCESS(f"Successfully seeded {len(GENUINE_GOOGLE_REVIEWS)} genuine reviews"))

        if Service.objects.count() == 0:
            services_data = [
                {
                    'slug': 'residential',
                    'title': 'Residential',
                    'subtitle': 'Private Residences & Villas',
                    'description': 'Refined spatial planning, bespoke joinery, and tactile materiality conceived for private living.',
                    'image': '/images/services/service-residential.jpg',
                    'image_alt': 'Luxury minimalist living salon with dark oak joinery and honed travertine floors',
                    'disciplines': ['Private Villas', 'Penthouses', 'Spatial Restructuring'],
                    'order': 1,
                    'is_active': True
                },
                {
                    'slug': 'commercial',
                    'title': 'Commercial',
                    'subtitle': 'Hospitality & Boutique Spaces',
                    'description': 'Elevated environments for boutique hotels, galleries, and executive salons with distinct identity.',
                    'image': '/images/services/service-commercial.jpg',
                    'image_alt': 'Boutique gallery and hotel lounge with sculpted furniture and fluted stone walls',
                    'disciplines': ['Boutique Hotels', 'Art Galleries', 'Executive Salons'],
                    'order': 2,
                    'is_active': True
                },
                {
                    'slug': 'architecture',
                    'title': 'Architecture',
                    'subtitle': 'Structural & Spatial Design',
                    'description': 'Harmonious dialogue between exterior site topography, geometric volumes, and natural diurnal light.',
                    'image': '/images/services/service-architecture.jpg',
                    'image_alt': 'Modern luxury villa architecture with stone colonnades and reflecting pool',
                    'disciplines': ['Site Planning', 'Facade Conception', 'Spatial Volume'],
                    'order': 3,
                    'is_active': True
                },
                {
                    'slug': 'turnkey',
                    'title': 'Turnkey Execution',
                    'subtitle': 'Artisanal Direction & Realization',
                    'description': 'Meticulous site management, master craftsman coordination, and complete furnishing curation.',
                    'image': '/images/services/service-turnkey.jpg',
                    'image_alt': 'Master craftsman inspecting bespoke wood fluting and stone shadow gap detail',
                    'disciplines': ['Material Procurement', 'Joinery Direction', 'Handover'],
                    'order': 4,
                    'is_active': True
                }
            ]
            for s in services_data:
                Service.objects.create(**s)
            self.stdout.write(self.style.SUCCESS(f"Successfully seeded {len(services_data)} services"))

        SiteSetting.load()
        self.stdout.write(self.style.SUCCESS("Initialized SiteSetting"))
