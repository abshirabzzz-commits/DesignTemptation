from django.core.management.base import BaseCommand
from projects.models import Project, ProjectImage

INITIAL_PROJECTS = [
    {
        "slug": "chevron-walnut-residence",
        "title": "Anoop, Sobha Dream Garden Project",
        "location": "Sobha Dream Gardens, Bengaluru",
        "category": "Interior Design",
        "property_type": "Private Residence",
        "year": "",
        "area": "",
        "short_description": "A sophisticated residence defined by a geometric chevron walnut TV feature wall, warm halo cove lighting, illuminated fluted partitions, and integrated slate-grey joinery.",
        "description": "The Anoop, Sobha Dream Garden Project unites deep tactile timber, acoustic architectural paneling, and tailored modern joinery. The living salon is anchored by a custom chevron-grooved walnut entertainment backdrop framed in continuous perimeter LED halo backlighting, seamlessly paired with a floor-to-ceiling fluted room divider featuring warm-lit display niches. An adjoining modular kitchen showcases dual-tone cabinetry over polished black granite countertops, while the private bedroom quarters feature full-height matte slate-grey wardrobes with solid walnut vertical pull hardware and built-in illuminated vanity mirrors.",
        "design_approach": "Conceived with a focus on balanced contrast and integrated architectural lighting. We employed geometric acoustic woodwork and recessed warm illumination to establish visual depth, while connecting the social entertaining salon, modular culinary zone, and private bedroom suites through consistent warm walnut accents.",
        "cover_image": "/images/projects/chevron-walnut-06.jpg",
        "featured": True,
        "gallery": [
            "/images/projects/chevron-walnut-06.jpg",
            "/images/projects/chevron-walnut-05.jpg",
            "/images/projects/chevron-walnut-04.jpg",
            "/images/projects/chevron-walnut-03.jpg",
            "/images/projects/chevron-walnut-01.jpg",
            "/images/projects/chevron-walnut-02.jpg",
        ],
    },
    {
        "slug": "japandi-oak-sanctuary",
        "title": "Sreeja, Sobha Dream Garden Project",
        "location": "Sobha Dream Gardens, Bengaluru",
        "category": "Interior Design",
        "property_type": "Private Residence",
        "year": "",
        "area": "",
        "short_description": "A serene Japandi interior featuring vertical slat-grooved natural oak wall paneling, an arched illuminated pooja mandir, handleless white cabinetry, and bespoke study nooks.",
        "description": "Rooted in Japandi serenity and natural light, the Sreeja, Sobha Dream Garden Project pairs natural light-toned oak millwork with clean matte white surfaces. The central living area features a vertical slat-paneled timber media wall washed in soft halo illumination, complemented by a custom arched wooden pooja altar with integrated cove backlighting. The minimalist L-shaped kitchen incorporates handleless white base cabinetry, solid quartz countertops, and an olive-gold ceramic backsplash, while private zones integrate customized light oak wardrobes with full-length dressing mirrors and dedicated study workspaces.",
        "design_approach": "Prioritizing visual calm, geometric balance, and practical everyday functionality. Light-toned oak joinery is paired with recessed cove lighting and minimalist brass hardware to maximize the sense of spatial volume and gentle diurnal illumination throughout the apartment.",
        "cover_image": "/images/projects/japandi-oak-05.jpg",
        "featured": True,
        "gallery": [
            "/images/projects/japandi-oak-05.jpg",
            "/images/projects/japandi-oak-01.jpg",
            "/images/projects/japandi-oak-02.jpg",
            "/images/projects/japandi-oak-03.jpg",
            "/images/projects/japandi-oak-04.jpg",
            "/images/projects/japandi-oak-06.jpg",
            "/images/projects/japandi-oak-07.jpg",
            "/images/projects/japandi-oak-08.jpg",
            "/images/projects/japandi-oak-09.jpg",
        ],
    },
    {
        "slug": "cerulean-walnut-flat",
        "title": "Radhakrishnan, Sobha Dream Acre Project",
        "location": "Sobha Dream Acres, Bengaluru",
        "category": "Interior Design",
        "property_type": "Private Residence",
        "year": "",
        "area": "",
        "short_description": "An expressive urban apartment pairing an ocean-teal and walnut modular kitchen with specialized pull-out utility storage, tandem drawers, and geometric sliding wardrobes.",
        "description": "The Radhakrishnan, Sobha Dream Acre Project demonstrates innovative spatial color-blocking and precision cabinetry engineering. A dramatic petrol-teal architectural archway frames an open modular kitchen featuring glossy ocean-teal base cabinetry, contrasting warm walnut upper units, polished black granite counters, and dedicated pull-out rollaway utility storage. The bedroom suites showcase custom full-height sliding wardrobes—one featuring geometric chevron routings with an illuminated vanity alcove, and another pairing neutral taupe with sage green architectural paneling and an integrated study workspace.",
        "design_approach": "Balancing bold chromatic identity with smart, ergonomic storage solutions. Every storage volume—from tandem culinary pull-outs to sliding wardrobe doors—was engineered to optimize urban living ergonomics while celebrating contrasting walnut and jewel-toned lacquer finishes.",
        "cover_image": "/images/projects/cerulean-walnut-02.jpg",
        "featured": True,
        "gallery": [
            "/images/projects/cerulean-walnut-02.jpg",
            "/images/projects/cerulean-walnut-01.jpg",
            "/images/projects/cerulean-walnut-03.jpg",
            "/images/projects/cerulean-walnut-04.jpg",
            "/images/projects/cerulean-walnut-05.jpg",
            "/images/projects/cerulean-walnut-06.jpg",
            "/images/projects/cerulean-walnut-07.jpg",
        ],
    },
]

class Command(BaseCommand):
    help = "Seed initial project data into the database"

    def handle(self, *args, **options):
        for item in INITIAL_PROJECTS:
            item_data = dict(item)
            gallery_urls = item_data.pop("gallery", [])
            project, created = Project.objects.update_or_create(
                slug=item_data["slug"],
                defaults=item_data
            )
            # Clear and re-populate gallery
            project.gallery_images.all().delete()
            for idx, img_url in enumerate(gallery_urls):
                ProjectImage.objects.create(
                    project=project,
                    image_url=img_url,
                    caption=f"{project.title} detail photograph 0{idx + 1}",
                    order=idx
                )
            status_str = "Created" if created else "Updated"
            self.stdout.write(self.style.SUCCESS(f"{status_str} project: {project.title}"))
        self.stdout.write(self.style.SUCCESS("Successfully seeded all projects!"))
