import { Project, Review, NavItem, ServiceItem, StatItem, ClientItem, ProcessStep, TransformationItem } from "@/types";

export const BRAND = {
  name: "DESIGN TEMPTATION",
  tagline: "INTERIORS & ARCHITECTURE",
  logo: "/images/brand/design-temptation-logo.png",
  founded: "Est. Studio",
  email: "enquiries@designtemptation.com",
  phone: "Available upon enquiry",
  location: "Bengaluru, Karnataka, India",
  address: {
    street: "101, Halasahalli Rd",
    locality: "Kavery Nagar",
    city: "Bengaluru",
    state: "Karnataka",
    postalCode: "560087",
    country: "India",
    full: "101, Halasahalli Rd, Kavery Nagar, Bengaluru, Karnataka 560087, India",
    lines: [
      "101, Halasahalli Rd,",
      "Kavery Nagar,",
      "Bengaluru,",
      "Karnataka 560087,",
      "India",
    ],
  },
  googleMapsUrl: "https://maps.app.goo.gl/JMVT86tY1W3Zc6e79?g_st=iw",
};

// Navigation matching editorial architectural standard
export const DESKTOP_NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Projects", href: "/projects" },
  { label: "FAQ", href: "/faq" },
  { label: "Contact", href: "/contact" },
];

export const MOBILE_NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Projects", href: "/projects" },
  { label: "FAQ", href: "/faq" },
  { label: "Contact", href: "/contact" },
];

// Preserving legacy NAV_ITEMS export for backward compatibility
export const NAV_ITEMS: NavItem[] = DESKTOP_NAV_ITEMS;

export const FOOTER_NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Projects", href: "/projects" },
  { label: "Reviews", href: "/reviews" },
  { label: "FAQ", href: "/faq" },
  { label: "Contact", href: "/contact" },
];

export const SERVICES: ServiceItem[] = [
  {
    id: "serv-01",
    slug: "residential",
    title: "Residential",
    subtitle: "Private Residences & Villas",
    description: "Refined spatial planning, bespoke joinery, and tactile materiality conceived for private living.",
    image: "/images/services/service-residential.jpg",
    imageAlt: "Luxury minimalist living salon with dark oak joinery and honed travertine floors",
    disciplines: ["Private Villas", "Penthouses", "Spatial Restructuring"],
  },
  {
    id: "serv-02",
    slug: "commercial",
    title: "Commercial",
    subtitle: "Hospitality & Boutique Spaces",
    description: "Elevated environments for boutique hotels, galleries, and executive salons with distinct identity.",
    image: "/images/services/service-commercial.jpg",
    imageAlt: "Boutique gallery and hotel lounge with sculpted furniture and fluted stone walls",
    disciplines: ["Boutique Hotels", "Art Galleries", "Executive Salons"],
  },
  {
    id: "serv-03",
    slug: "architecture",
    title: "Architecture",
    subtitle: "Structural & Spatial Design",
    description: "Harmonious dialogue between exterior site topography, geometric volumes, and natural diurnal light.",
    image: "/images/services/service-architecture.jpg",
    imageAlt: "Modern luxury villa architecture with stone colonnades and reflecting pool",
    disciplines: ["Site Planning", "Facade Conception", "Spatial Volume"],
  },
  {
    id: "serv-04",
    slug: "turnkey",
    title: "Turnkey Execution",
    subtitle: "Artisanal Direction & Realization",
    description: "Meticulous site management, master craftsman coordination, and complete furnishing curation.",
    image: "/images/services/service-turnkey.jpg",
    imageAlt: "Master craftsman inspecting bespoke wood fluting and stone shadow gap detail",
    disciplines: ["Material Procurement", "Joinery Direction", "Handover"],
  },
];

export const CLIENT_LOGOS: ClientItem[] = [
  { id: "c1", name: "Client Logo 01", category: "Private Estate", isPlaceholder: true },
  { id: "c2", name: "Client Logo 02", category: "Hospitality Group", isPlaceholder: true },
  { id: "c3", name: "Client Logo 03", category: "Architectural Trust", isPlaceholder: true },
  { id: "c4", name: "Client Logo 04", category: "Heritage Residence", isPlaceholder: true },
  { id: "c5", name: "Client Logo 05", category: "Private Atelier", isPlaceholder: true },
];

export const STATISTICS: StatItem[] = [
  { id: "stat-01", value: "100+", label: "Projects Completed", numericValue: 100, suffix: "+" },
  { id: "stat-02", value: "5+", label: "Years of Experience", numericValue: 5, suffix: "+" },
  { id: "stat-03", value: "50+", label: "Clients Served", numericValue: 50, suffix: "+" },
  { id: "stat-04", value: "10+", label: "Design Concepts", numericValue: 10, suffix: "+" },
];


export const PROJECT_CATEGORIES = [
  "All",
  "Interior Design",
  "Architecture",
  "Turnkey Execution",
] as const;

export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number];

export const PROJECTS: Project[] = [
  {
    id: "proj-real-01",
    slug: "chevron-walnut-residence",
    title: "Anoop, Sobha Dream Garden Project",
    location: "Sobha Dream Gardens, Bengaluru",
    category: "Interior Design",
    propertyType: "Private Residence",
    year: "",
    area: undefined,
    shortDescription: "A sophisticated residence defined by a geometric chevron walnut TV feature wall, warm halo cove lighting, illuminated fluted partitions, and integrated slate-grey joinery.",
    description: "The Anoop, Sobha Dream Garden Project unites deep tactile timber, acoustic architectural paneling, and tailored modern joinery. The living salon is anchored by a custom chevron-grooved walnut entertainment backdrop framed in continuous perimeter LED halo backlighting, seamlessly paired with a floor-to-ceiling fluted room divider featuring warm-lit display niches. An adjoining modular kitchen showcases dual-tone cabinetry over polished black granite countertops, while the private bedroom quarters feature full-height matte slate-grey wardrobes with solid walnut vertical pull hardware and built-in illuminated vanity mirrors.",
    designApproach: "Conceived with a focus on balanced contrast and integrated architectural lighting. We employed geometric acoustic woodwork and recessed warm illumination to establish visual depth, while connecting the social entertaining salon, modular culinary zone, and private bedroom suites through consistent warm walnut accents.",
    coverImage: "/images/projects/chevron-walnut-06.jpg",
    image: "/images/projects/chevron-walnut-06.jpg",
    imageAlt: "Anoop, Sobha Dream Garden Project - Geometric chevron walnut TV feature wall with perimeter warm LED halo illumination",
    aspectRatio: "horizontal",
    galleryImages: [
      "/images/projects/chevron-walnut-06.jpg",
      "/images/projects/chevron-walnut-05.jpg",
      "/images/projects/chevron-walnut-04.jpg",
      "/images/projects/chevron-walnut-03.jpg",
      "/images/projects/chevron-walnut-01.jpg",
      "/images/projects/chevron-walnut-02.jpg",
    ],
    scope: [
      "Custom Geometric Chevron Walnut Feature Wall",
      "Floor-to-Ceiling Fluted Room Partition with Illuminated Niches",
      "Modular Kitchen with Black Granite Countertops",
      "Full-Height Slate-Grey & Walnut Wardrobes with Vanity Alcoves",
    ],
    featured: true,
    createdAt: "2026-02-01T00:00:00Z",
  },
  {
    id: "proj-real-02",
    slug: "japandi-oak-sanctuary",
    title: "Sreeja, Sobha Dream Garden Project",
    location: "Sobha Dream Gardens, Bengaluru",
    category: "Interior Design",
    propertyType: "Private Residence",
    year: "",
    area: undefined,
    shortDescription: "A serene Japandi interior featuring vertical slat-grooved natural oak wall paneling, an arched illuminated pooja mandir, handleless white cabinetry, and bespoke study nooks.",
    description: "Rooted in Japandi serenity and natural light, the Sreeja, Sobha Dream Garden Project pairs natural light-toned oak millwork with clean matte white surfaces. The central living area features a vertical slat-paneled timber media wall washed in soft halo illumination, complemented by a custom arched wooden pooja altar with integrated cove backlighting. The minimalist L-shaped kitchen incorporates handleless white base cabinetry, solid quartz countertops, and an olive-gold ceramic backsplash, while private zones integrate customized light oak wardrobes with full-length dressing mirrors and dedicated study workspaces.",
    designApproach: "Prioritizing visual calm, geometric balance, and practical everyday functionality. Light-toned oak joinery is paired with recessed cove lighting and minimalist brass hardware to maximize the sense of spatial volume and gentle diurnal illumination throughout the apartment.",
    coverImage: "/images/projects/japandi-oak-05.jpg",
    image: "/images/projects/japandi-oak-05.jpg",
    imageAlt: "Sreeja, Sobha Dream Garden Project - Vertical slat-grooved light oak media wall with perimeter warm LED halo glow",
    aspectRatio: "horizontal",
    galleryImages: [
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
    scope: [
      "Vertical Slat-Grooved Light Oak Entertainment Wall",
      "Custom Arched Wooden Pooja Mandir with Halo Backlighting",
      "Minimalist Handleless White & Oak Modular Kitchen",
      "Full-Height Oak Wardrobe Suites & Integrated Study Desks",
    ],
    featured: true,
    createdAt: "2026-02-02T00:00:00Z",
  },
  {
    id: "proj-real-03",
    slug: "cerulean-walnut-flat",
    title: "Radhakrishnan, Sobha Dream Acre Project",
    location: "Sobha Dream Acres, Bengaluru",
    category: "Interior Design",
    propertyType: "Private Residence",
    year: "",
    area: undefined,
    shortDescription: "An expressive urban apartment pairing an ocean-teal and walnut modular kitchen with specialized pull-out utility storage, tandem drawers, and geometric sliding wardrobes.",
    description: "The Radhakrishnan, Sobha Dream Acre Project demonstrates innovative spatial color-blocking and precision cabinetry engineering. A dramatic petrol-teal architectural archway frames an open modular kitchen featuring glossy ocean-teal base cabinetry, contrasting warm walnut upper units, polished black granite counters, and dedicated pull-out rollaway utility storage. The bedroom suites showcase custom full-height sliding wardrobes—one featuring geometric chevron routings with an illuminated vanity alcove, and another pairing neutral taupe with sage green architectural paneling and an integrated study workspace.",
    designApproach: "Balancing bold chromatic identity with smart, ergonomic storage solutions. Every storage volume—from tandem culinary pull-outs to sliding wardrobe doors—was engineered to optimize urban living ergonomics while celebrating contrasting walnut and jewel-toned lacquer finishes.",
    coverImage: "/images/projects/cerulean-walnut-02.jpg",
    image: "/images/projects/cerulean-walnut-02.jpg",
    imageAlt: "Radhakrishnan, Sobha Dream Acre Project - Modular kitchen cooking vista with ocean-teal base units, walnut upper cabinets, and black granite",
    aspectRatio: "horizontal",
    galleryImages: [
      "/images/projects/cerulean-walnut-02.jpg",
      "/images/projects/cerulean-walnut-01.jpg",
      "/images/projects/cerulean-walnut-03.jpg",
      "/images/projects/cerulean-walnut-04.jpg",
      "/images/projects/cerulean-walnut-05.jpg",
      "/images/projects/cerulean-walnut-06.jpg",
      "/images/projects/cerulean-walnut-07.jpg",
    ],
    scope: [
      "Ocean-Teal & Warm Walnut Modular Kitchen",
      "Custom Ergonomic Drawer Systems & Concealed Cylinder Storage",
      "Master Sliding Wardrobe with Chevron Detailing & Vanity",
      "Two-Tone Sage Green Bedroom Suite with Study Integration",
    ],
    featured: true,
    createdAt: "2026-02-03T00:00:00Z",
  },
];

/**
 * Retrieve featured projects for homepage showcase (exactly 3 items)
 */
export function getFeaturedProjects(): Project[] {
  const featured = PROJECTS.filter((p) => p.featured);
  return featured.length >= 3 ? featured.slice(0, 3) : PROJECTS.slice(0, 3);
}

/**
 * Lookup single project by slug
 */
export function getProjectBySlug(slug: string): Project | undefined {
  return PROJECTS.find((p) => p.slug === slug);
}

export const PHILOSOPHY_POINTS = [
  {
    number: "01",
    title: "SPACE",
    subtitle: "Spatial Volume & Proportion",
    description:
      "We calibrate spatial flow, sightlines, and ceiling volumes so architecture naturally fosters quietude, rhythm, and clarity in daily life.",
  },
  {
    number: "02",
    title: "MATERIAL",
    subtitle: "Tactility & Honesty",
    description:
      "We source honest, enduring materials—honed travertine, quarter-sawn oak, raw patinated bronze, and hand-loomed linens that gain character through time.",
  },
  {
    number: "03",
    title: "LIGHT",
    subtitle: "Diurnal Choreography",
    description:
      "Light is treated as an architectural material. We study solar paths and design concealed warm luminaires to sculpt shadow, warmth, and texture.",
  },
  {
    number: "04",
    title: "DETAIL",
    subtitle: "Artisanal Execution",
    description:
      "Uncompromising precision in architectural reveals, flush thresholds, and bespoke joinery junctions where human touch meets master craftsmanship.",
  },
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    step: "01",
    title: "CONSULTATION",
    description: "Understand the client's requirements, lifestyle and project vision.",
  },
  {
    step: "02",
    title: "CONCEPT & DESIGN",
    description: "Develop the design direction, layouts, materials and visual concepts.",
  },
  {
    step: "03",
    title: "3D VISUALIZATION",
    description: "Present realistic 3D views and refine the design with the client.",
  },
  {
    step: "04",
    title: "EXECUTION",
    description: "Coordinate execution and bring the approved design into reality.",
  },
];

export const TRANSFORMATION_SHOWCASE: TransformationItem = {
  projectName: "Contemporary Residence",
  location: "Bengaluru, Karnataka",
  description: "A considered transformation focused on light, proportion, material and everyday functionality.",
  beforeImage: "/images/transformation/transformation-before.jpg",
  afterImage: "/images/transformation/transformation-after.jpg",
  beforeAlt: "Contemporary Residence interior shell prior to renovation with bare concrete structure",
  afterAlt: "Completed Contemporary Residence living salon with honed Roman travertine, custom dark walnut millwork, and warm fireplace",
};

export const FEATURED_REVIEW: Review = {
  id: "rev-01",
  quote:
    "DESIGN TEMPTATION transformed our residence into a deeply calm, architectural sanctuary. The exquisite interplay of limestone, natural light, and bespoke oak millwork exceeded every expectation.",
  rating: 5,
  clientName: "Elena & Marcus Vance",
  projectType: "Private Villa Commission",
  location: "Mallorca",
  year: "2025",
};

export const REVIEWS: Review[] = [
  FEATURED_REVIEW,
  {
    id: "rev-02",
    quote:
      "Working with the atelier was an effortless dialogue. Their sensitivity to proportions and natural illumination created spaces that feel both monumental and intimately personal.",
    rating: 5,
    clientName: "David & Claire Sterling",
    projectType: "Duplex Penthouse",
    location: "Kensington, London",
    year: "2024",
  },
  {
    id: "rev-03",
    quote:
      "Every threshold, shadow line, and material transition was executed with quiet mastery. The result is pure serenity that will stand the test of time.",
    rating: 5,
    clientName: "Julian Thorne",
    projectType: "Private Pavilion",
    location: "Lake Como",
    year: "2025",
  },
  {
    id: "rev-04",
    quote:
      "A rare studio that truly listens. They elevated our daily living rituals through restrained spatial geometry and honest tactile materials.",
    rating: 5,
    clientName: "Sofia Al-Mansoor",
    projectType: "Modernist Residence",
    location: "Dubai",
    year: "2025",
  },
  {
    id: "rev-05",
    quote:
      "The precision in joinery details and acoustic balance exceeded anything we envisioned. An absolute joy to experience daily.",
    rating: 5,
    clientName: "Henrik Lindqvist",
    projectType: "Archipelago Retreat",
    location: "Stockholm",
    year: "2024",
  },
  {
    id: "rev-06",
    quote:
      "DESIGN TEMPTATION brought architectural rigor and poetic warmth together seamlessly. Their turnkey execution was utterly flawless.",
    rating: 5,
    clientName: "Beatrice Fontaine",
    projectType: "Heritage Residence",
    location: "Paris",
    year: "2025",
  },
];

export { FAQS, HOMEPAGE_FAQS } from "./faqs";
