import { jsPDF } from "jspdf";
import { BRAND } from "@/data/content";
import { SITE_URL } from "@/lib/site";

export interface EstimatePdfPayload {
  fullName: string;
  phone: string;
  email: string;
  projectLocation: string;
  projectType: string;
  otherProjectType?: string;
  propertyType?: string;
  otherPropertyType?: string;
  projectArea?: string;
  budgetRange?: string;
  servicesRequired?: string[];
  otherService?: string;
  requirements?: string;
}

interface LoadedImage {
  dataUrl: string;
  width: number;
  height: number;
  format: "PNG" | "JPEG";
}

interface ServiceGuideEntry {
  key: string;
  title: string;
  subtitle: string;
  description: string;
  highlights: string[];
  image?: string;
}

const SERVICE_CATALOG: Record<string, ServiceGuideEntry> = {
  "Interior Design": {
    key: "Interior Design",
    title: "Interior Design",
    subtitle: "Private Residences, Commercial Spaces & Bespoke Interiors",
    description:
      "Bespoke spatial curation, custom architectural millwork, and tactile materiality conceived around the way you live.",
    highlights: ["Space Planning", "Custom Furnishings & Millwork", "Material & Lighting Curation"],
    image: "/images/services/service-residential.jpg",
  },
  Architecture: {
    key: "Architecture",
    title: "Architecture",
    subtitle: "Structural Volumes & Daylighting",
    description:
      "Harmonious dialogue between exterior topography, sculptural geometry, and curated natural diurnal light.",
    highlights: [
      "Site Topography & Master Planning",
      "Facade & Volumetric Conception",
      "Seamless Indoor-Outdoor Flow",
    ],
    image: "/images/services/service-architecture.jpg",
  },
  "Turnkey Execution": {
    key: "Turnkey Execution",
    title: "Turnkey Execution",
    subtitle: "Artisanal Direction & Delivery",
    description:
      "Meticulous site management, master craftsman coordination, bespoke furniture fabrication, and white-glove handover.",
    highlights: [
      "Full Space Transformation",
      "Bespoke Millwork & Fabrication",
      "White-Glove Site Handover",
    ],
    image: "/images/services/service-turnkey.jpg",
  },
  "Space Planning": {
    key: "Space Planning",
    title: "Space Planning",
    subtitle: "Circulation, Proportion & Functional Zoning",
    description:
      "Thoughtful spatial restructuring, layout drawings, and ergonomic flow optimization tailored to your property typology.",
    highlights: ["Functional Zoning", "Layout & Furniture Plans", "Daylight & Flow Optimization"],
    image: "/images/projects/project-01-horizontal.jpg",
  },
  "3D Visualization": {
    key: "3D Visualization",
    title: "3D Visualization",
    subtitle: "Photorealistic Modelling & Material Preview",
    description:
      "Realistic 3D views and material-lighting studies to help you experience and refine the proposed space before execution.",
    highlights: ["3D Spatial Modelling", "Material & Lighting Studies", "Iterative Design Approval"],
    image: "/images/projects/project-03-architectural.jpg",
  },
};

const PDF_PROCESS_STAGES = [
  {
    step: "01",
    title: "CONSULTATION",
    description: "Understand your requirements, lifestyle rituals, and architectural vision.",
    details: [
      "Initial discovery discussion",
      "Requirements & brief gathering",
      "Lifestyle & spatial understanding",
      "Project roadmap alignment",
    ],
  },
  {
    step: "02",
    title: "CONCEPT & DESIGN",
    description: "Develop the design direction, spatial layouts, materials, and visual concepts.",
    details: [
      "Functional space planning",
      "Mood boards & tactile materials",
      "Detailed layout drawings",
      "Design & specification alignment",
    ],
  },
  {
    step: "03",
    title: "3D VISUALIZATION",
    description: "Present realistic 3D views and refine every detail together before site work.",
    details: [
      "3D spatial modelling",
      "Material & lighting studies",
      "Iterative design refinement",
      "Final design sign-off",
    ],
  },
  {
    step: "04",
    title: "EXECUTION",
    description: "Coordinate skilled craftsmen and site execution to bring the design into reality.",
    details: [
      "On-site coordination",
      "Material & finish implementation",
      "Quality supervision",
      "Final studio handover",
    ],
  },
];

const CLIENT_GUIDANCE_ITEMS = [
  {
    title: "01 · Spatial Flow & Daylight",
    body: "Prioritize clear circulation paths and natural light orientation before selecting furniture or partitions.",
  },
  {
    title: "02 · Materiality & Longevity",
    body: "Honest surfaces such as natural stone, seasoned timber, and breathable finishes age gracefully over time.",
  },
  {
    title: "03 · Bespoke Joinery & Storage",
    body: "Integrated millwork tailored to daily routines keeps rooms calm, uncluttered, and effortlessly functional.",
  },
  {
    title: "04 · Preparing for Consultation",
    body: "Keep floor plans, inspiration references, and priority room goals ready for our initial design review.",
  },
];

/**
 * Loads an image asset and optionally center-crops it to match a target aspect ratio
 * so images are never stretched or distorted inside PDF frames.
 */
async function loadImageAsset(
  src: string,
  preserveAlpha = false,
  targetAspect?: number
): Promise<LoadedImage | null> {
  if (typeof window === "undefined") return null;
  try {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error(`Failed to load image: ${src}`));
      img.src = src;
    });

    const natW = img.naturalWidth || img.width;
    const natH = img.naturalHeight || img.height;
    if (!natW || !natH) return null;

    let sx = 0;
    let sy = 0;
    let sw = natW;
    let sh = natH;

    if (targetAspect && targetAspect > 0) {
      const srcAspect = natW / natH;
      if (srcAspect > targetAspect) {
        sw = Math.round(natH * targetAspect);
        sx = Math.round((natW - sw) / 2);
      } else if (srcAspect < targetAspect) {
        sh = Math.round(natW / targetAspect);
        sy = Math.round((natH - sh) / 2);
      }
    }

    const canvas = document.createElement("canvas");
    canvas.width = sw;
    canvas.height = sh;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    if (!preserveAlpha) {
      ctx.fillStyle = "#FAF8F5";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);

    const format = preserveAlpha ? "PNG" : "JPEG";
    const dataUrl = canvas.toDataURL(preserveAlpha ? "image/png" : "image/jpeg", 0.9);
    return {
      dataUrl,
      width: canvas.width,
      height: canvas.height,
      format,
    };
  } catch {
    return null;
  }
}

function formatIndianArea(area?: string): string | null {
  if (!area || !area.trim()) return null;
  const num = Number(area.trim());
  if (!isNaN(num) && num > 0) {
    return `${new Intl.NumberFormat("en-IN").format(num)} sq.ft.`;
  }
  return `${area.trim()} sq.ft.`;
}

function resolveDisplayProjectType(payload: EstimatePdfPayload): string {
  if (payload.projectType === "Other" && payload.otherProjectType?.trim()) {
    return `Other — ${payload.otherProjectType.trim()}`;
  }
  return payload.projectType;
}

function resolveDisplayPropertyType(payload: EstimatePdfPayload): string | null {
  if (!payload.propertyType || !payload.propertyType.trim()) return null;
  if (payload.propertyType === "Other" && payload.otherPropertyType?.trim()) {
    return `Other — ${payload.otherPropertyType.trim()}`;
  }
  return payload.propertyType;
}

function buildPersonalizedIntro(payload: EstimatePdfPayload): string {
  const displayType = resolveDisplayProjectType(payload);
  const displayProp = resolveDisplayPropertyType(payload);
  const area = formatIndianArea(payload.projectArea);

  const scopeParts: string[] = [displayType];
  if (displayProp) scopeParts.push(displayProp);
  if (area) scopeParts.push(`approx. ${area}`);

  const scopeSummary = scopeParts.join(" · ");
  const servicesList =
    payload.servicesRequired && payload.servicesRequired.length > 0
      ? payload.servicesRequired
          .map((s) => (s === "Other" && payload.otherService?.trim() ? payload.otherService.trim() : s))
          .join(", ")
      : null;

  if (servicesList) {
    return `Prepared exclusively for ${payload.fullName}, this curated interior design guide introduces our architectural approach for your ${scopeSummary} project in ${payload.projectLocation}, tailored around ${servicesList}.`;
  }
  return `Prepared exclusively for ${payload.fullName}, this curated interior design guide introduces our studio methodology, relevant design services, and practical planning guidance for your ${scopeSummary} project in ${payload.projectLocation}.`;
}

function resolveRelevantServices(payload: EstimatePdfPayload): ServiceGuideEntry[] {
  const selected = payload.servicesRequired ? [...payload.servicesRequired] : [];

  if (selected.length === 0) {
    if (
      payload.projectType === "Residential Interior" ||
      payload.projectType === "Commercial Interior" ||
      payload.projectType === "Complete Home Design"
    ) {
      selected.push("Interior Design");
    } else if (payload.projectType === "Architecture") {
      selected.push("Architecture");
    } else if (payload.projectType === "Turnkey Execution") {
      selected.push("Turnkey Execution");
    } else if (payload.projectType === "Other" && payload.otherProjectType?.trim()) {
      selected.push("Other");
    } else {
      selected.push("Interior Design");
    }
  }

  const entries: ServiceGuideEntry[] = [];
  for (const item of selected) {
    if (item === "Other") {
      const customDesc =
        payload.otherService?.trim() ||
        payload.otherProjectType?.trim() ||
        "Custom architectural & interior scope as specified in your project brief.";
      entries.push({
        key: "Other",
        title: "Custom Design Scope",
        subtitle: "Client-Specified Requirements",
        description: customDesc,
        highlights: [],
      });
    } else if (SERVICE_CATALOG[item]) {
      entries.push(SERVICE_CATALOG[item]);
    }
  }

  return entries;
}

function applyPageFooters(doc: jsPDF) {
  const totalPages = doc.getNumberOfPages();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    if (p === 1) {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(166, 145, 119);
      doc.text(`${SITE_URL}  ·  Page 1 of ${totalPages}`, pageWidth / 2, pageHeight - 11, {
        align: "center",
      });
    } else {
      doc.setDrawColor(236, 231, 223);
      doc.setLineWidth(0.3);
      doc.line(18, pageHeight - 16, pageWidth - 18, pageHeight - 16);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(140, 135, 126);
      doc.text("DESIGN TEMPTATION  ·  YOUR DESIGN GUIDE", 18, pageHeight - 10);
      doc.text(`Page ${p} of ${totalPages}`, pageWidth - 18, pageHeight - 10, {
        align: "right",
      });
    }
  }
}

function drawLightPageHeader(doc: jsPDF, eyebrow: string, heading: string) {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  doc.setFillColor(250, 248, 245);
  doc.rect(0, 0, pageWidth, pageHeight, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(140, 135, 126);
  doc.text(eyebrow, 18, 22);

  doc.setFont("times", "normal");
  doc.setFontSize(23);
  doc.setTextColor(23, 22, 21);
  doc.text(heading, 18, 32);

  doc.setDrawColor(236, 231, 223);
  doc.setLineWidth(0.35);
  doc.line(18, 38, pageWidth - 18, 38);
}

/**
 * Generates and downloads a personalized Design Temptation Interior Design Guide PDF.
 */
export async function generateEstimateGuidePdf(payload: EstimatePdfPayload): Promise<void> {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  doc.setProperties({
    title: "DESIGN TEMPTATION — YOUR DESIGN GUIDE",
    subject: "Personalized Interior Design Guide",
    author: "DESIGN TEMPTATION",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  const relevantServices = resolveRelevantServices(payload);
  const serviceImagePaths = Array.from(
    new Set(relevantServices.map((s) => s.image).filter((img): img is string => Boolean(img)))
  );

  const coverWidth = pageWidth - 36;
  const coverHeight = 84;

  const [logoImg, coverImg, ...loadedServiceImgs] = await Promise.all([
    loadImageAsset(BRAND.logo, true),
    loadImageAsset("/images/hero/hero-main.jpg", false, coverWidth / coverHeight),
    ...serviceImagePaths.map((path) => loadImageAsset(path, false, 1)),
  ]);

  const serviceImgMap = new Map<string, LoadedImage | null>();
  serviceImagePaths.forEach((path, i) => {
    serviceImgMap.set(path, loadedServiceImgs[i] ?? null);
  });

  // =========================================================================
  // PAGE 1 — PERSONALIZED COVER & INTRODUCTION
  // =========================================================================
  doc.setFillColor(23, 22, 21); // #171615
  doc.rect(0, 0, pageWidth, pageHeight, "F");

  if (logoImg) {
    doc.setFillColor(250, 248, 245);
    doc.roundedRect(18, 15, 18, 16, 1.5, 1.5, "F");
    const logoAspect = logoImg.width / logoImg.height || 1.19;
    const drawW = 14;
    const drawH = Math.min(13, drawW / logoAspect);
    const logoY = 15 + (16 - drawH) / 2;
    doc.addImage(logoImg.dataUrl, logoImg.format, 20, logoY, drawW, drawH);
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(250, 248, 245);
  doc.text("DESIGN TEMPTATION", 41, 21.5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(197, 168, 128);
  doc.text("INTERIORS & ARCHITECTURE", 41, 26.5);

  doc.setDrawColor(197, 168, 128);
  doc.setLineWidth(0.4);
  doc.line(18, 37, pageWidth - 18, 37);

  if (coverImg) {
    doc.addImage(coverImg.dataUrl, coverImg.format, 18, 43, coverWidth, coverHeight);
    doc.setDrawColor(84, 67, 54);
    doc.setLineWidth(0.5);
    doc.rect(18, 43, coverWidth, coverHeight);
  } else {
    doc.setFillColor(36, 24, 17);
    doc.rect(18, 43, coverWidth, coverHeight, "F");
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(197, 168, 128);
  doc.text("PERSONALIZED INTERIOR DESIGN GUIDE", 18, 139);

  doc.setFont("times", "normal");
  doc.setFontSize(22);
  doc.setTextColor(250, 248, 245);
  const titleLines = doc.splitTextToSize(
    "DESIGN TEMPTATION — YOUR DESIGN GUIDE",
    pageWidth - 36
  );
  doc.text(titleLines, 18, 149);

  const introY = 149 + titleLines.length * 9 + 4;
  const introText = buildPersonalizedIntro(payload);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(223, 217, 207);
  const introLines = doc.splitTextToSize(introText, pageWidth - 36);
  doc.text(introLines, 18, introY);

  // Personalized Client Summary Card positioned dynamically below intro
  const cardTop = Math.max(198, introY + introLines.length * 5.2 + 8);
  doc.setFillColor(32, 26, 22);
  doc.setDrawColor(84, 67, 54);
  doc.setLineWidth(0.4);
  doc.rect(18, cardTop, pageWidth - 36, 60, "FD");

  const formattedDate = new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date());

  const coverRows: Array<[string, string]> = [
    ["PREPARED FOR", payload.fullName],
    ["PROJECT TYPE", resolveDisplayProjectType(payload)],
    ["PROJECT LOCATION", payload.projectLocation],
    ["DATE PREPARED", formattedDate],
  ];

  let cy = cardTop + 12.5;
  for (const [label, value] of coverRows) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(197, 168, 128);
    doc.text(label, 25, cy);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10.5);
    doc.setTextColor(250, 248, 245);
    const valLines = doc.splitTextToSize(value, pageWidth - 98);
    doc.text(valLines[0] || value, 74, cy);
    cy += 12.2;
  }

  // =========================================================================
  // PAGE 2 — YOUR PROJECT PROFILE & CLIENT DESIGN GUIDANCE
  // =========================================================================
  doc.addPage();
  drawLightPageHeader(doc, "01  ·  CLIENT PROJECT BRIEF", "Your Project Profile");

  const profileRows: Array<[string, string]> = [
    ["Client Name", payload.fullName],
    ["Mobile Number", payload.phone],
    ["Email Address", payload.email],
    ["Project Location", payload.projectLocation],
    ["Project Type", resolveDisplayProjectType(payload)],
  ];

  const propDisplay = resolveDisplayPropertyType(payload);
  if (propDisplay) {
    profileRows.push(["Property Type", propDisplay]);
  }

  const areaDisplay = formatIndianArea(payload.projectArea);
  if (areaDisplay) {
    profileRows.push(["Approximate Area", areaDisplay]);
  }

  if (payload.budgetRange && payload.budgetRange.trim()) {
    profileRows.push(["Shared Budget Preference", payload.budgetRange.trim()]);
  }

  if (payload.servicesRequired && payload.servicesRequired.length > 0) {
    const formattedServices = payload.servicesRequired
      .map((s) => (s === "Other" && payload.otherService?.trim() ? `Other (${payload.otherService.trim()})` : s))
      .join(", ");
    profileRows.push(["Selected Services", formattedServices]);
  }

  if (payload.requirements && payload.requirements.trim()) {
    profileRows.push(["Project Notes", payload.requirements.trim()]);
  }

  const preparedProfileRows = profileRows.map(([label, value]) => {
    const lines = doc.splitTextToSize(value, pageWidth - 96);
    const rowHeight = Math.max(9.2, lines.length * 4.8 + 4.4);
    return { label, lines, rowHeight };
  });

  const profileCardHeight = preparedProfileRows.reduce((sum, r) => sum + r.rowHeight, 10);
  let py = 44;

  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(236, 231, 223);
  doc.setLineWidth(0.35);
  doc.rect(18, py, pageWidth - 36, profileCardHeight, "FD");
  py += 9;

  for (const row of preparedProfileRows) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.8);
    doc.setTextColor(140, 135, 126);
    doc.text(row.label.toUpperCase(), 24, py);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(23, 22, 21);
    doc.text(row.lines, 78, py);
    py += row.rowHeight;
  }

  // Editorial Guide Disclaimer Note
  const noteY = py + 7;
  const noteText =
    "This Design Guide is curated to introduce Design Temptation's design approach, services, and planning recommendations tailored to your brief. It is an informational consultation guide—not a commercial quotation, invoice, or cost estimate.";
  const disclaimerLines = doc.splitTextToSize(noteText, pageWidth - 48);
  const noteHeight = Math.max(22, disclaimerLines.length * 4.6 + 13);

  doc.setFillColor(244, 241, 234);
  doc.setDrawColor(223, 217, 207);
  doc.rect(18, noteY, pageWidth - 36, noteHeight, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.2);
  doc.setTextColor(23, 22, 21);
  doc.text("ABOUT THIS DESIGN GUIDE", 24, noteY + 7.5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.8);
  doc.setTextColor(90, 87, 82);
  doc.text(disclaimerLines, 24, noteY + 13.5);

  // Client Design Guidance 2x2 Grid (if space allows on page 2, else start clean page)
  let guidanceStartY = noteY + noteHeight + 10;
  const guidanceBoxH = 34;
  const neededGuidanceH = 16 + guidanceBoxH * 2 + 6;
  if (guidanceStartY + neededGuidanceH > pageHeight - 22) {
    doc.addPage();
    drawLightPageHeader(doc, "02  ·  DESIGN GUIDANCE", "Key Principles for Your Space");
    guidanceStartY = 46;
  } else {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.2);
    doc.setTextColor(140, 135, 126);
    doc.text("02  ·  CLIENT DESIGN GUIDANCE", 18, guidanceStartY);

    doc.setFont("times", "normal");
    doc.setFontSize(17);
    doc.setTextColor(23, 22, 21);
    doc.text("Planning Considerations for Your Project", 18, guidanceStartY + 8);
    guidanceStartY += 13;
  }

  const gColW = (pageWidth - 42) / 2;
  CLIENT_GUIDANCE_ITEMS.forEach((tip, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const gx = 18 + col * (gColW + 6);
    const gy = guidanceStartY + row * (guidanceBoxH + 5);

    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(236, 231, 223);
    doc.setLineWidth(0.35);
    doc.rect(gx, gy, gColW, guidanceBoxH, "FD");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(23, 22, 21);
    doc.text(tip.title, gx + 5, gy + 8);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.4);
    doc.setTextColor(90, 87, 82);
    const tipLines = doc.splitTextToSize(tip.body, gColW - 10);
    doc.text(tipLines, gx + 5, gy + 14.5);
  });

  // =========================================================================
  // PAGE 3+ — RELEVANT DESIGN SERVICES
  // =========================================================================
  const addServicesHeader = (isContinuation = false) => {
    doc.addPage();
    drawLightPageHeader(
      doc,
      isContinuation ? "03  ·  RELEVANT SERVICES (CONTINUED)" : "03  ·  TAILORED DESIGN SERVICES",
      "Services Relevant to Your Project"
    );
  };

  addServicesHeader(false);
  let sy = 46;

  for (const service of relevantServices) {
    const descLines = doc.splitTextToSize(
      service.description,
      service.image ? pageWidth - 108 : pageWidth - 48
    );
    const highlightsHeight =
      service.highlights.length > 0 ? service.highlights.length * 5.2 + 4 : 0;
    const cardHeight = Math.max(
      service.image ? 62 : 42,
      28 + descLines.length * 4.8 + highlightsHeight
    );

    if (sy + cardHeight > pageHeight - 24) {
      addServicesHeader(true);
      sy = 46;
    }

    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(236, 231, 223);
    doc.setLineWidth(0.35);
    doc.rect(18, sy, pageWidth - 36, cardHeight, "FD");

    let textX = 24;
    if (service.image) {
      const img = serviceImgMap.get(service.image);
      if (img) {
        doc.addImage(img.dataUrl, img.format, 23, sy + 6, 50, 50);
      } else {
        doc.setFillColor(236, 231, 223);
        doc.rect(23, sy + 6, 50, 50, "F");
      }
      textX = 80;
    }

    doc.setFont("times", "normal");
    doc.setFontSize(16);
    doc.setTextColor(23, 22, 21);
    doc.text(service.title, textX, sy + 13);

    doc.setFont("times", "italic");
    doc.setFontSize(9.8);
    doc.setTextColor(140, 128, 113);
    doc.text(service.subtitle, textX, sy + 19.5);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.2);
    doc.setTextColor(79, 72, 63);
    doc.text(descLines, textX, sy + 27);

    if (service.highlights.length > 0) {
      let hy = sy + 27 + descLines.length * 4.8 + 3;
      for (const h of service.highlights) {
        doc.setFillColor(197, 168, 128);
        doc.circle(textX + 1.2, hy - 1, 0.7, "F");
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8.5);
        doc.setTextColor(90, 87, 82);
        doc.text(h, textX + 4.5, hy);
        hy += 5.2;
      }
    }

    sy += cardHeight + 7;
  }

  // =========================================================================
  // FINAL PAGE — OUR DESIGN PROCESS & STUDIO CONTACT
  // =========================================================================
  doc.addPage();
  drawLightPageHeader(doc, "04  ·  DESIGN METHODOLOGY & CONTACT", "Our Design Process & Next Steps");

  const colWidth = (pageWidth - 44) / 2;
  const boxHeight = 62;

  PDF_PROCESS_STAGES.forEach((stage, index) => {
    const col = index % 2;
    const row = Math.floor(index / 2);
    const x = 18 + col * (colWidth + 8);
    const y = 46 + row * (boxHeight + 6);

    doc.setFillColor(36, 24, 17);
    doc.setDrawColor(84, 67, 54);
    doc.rect(x, y, colWidth, boxHeight, "FD");

    doc.setFont("times", "normal");
    doc.setFontSize(14);
    doc.setTextColor(212, 181, 142);
    doc.text(stage.step, x + 6, y + 11);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    doc.setTextColor(250, 248, 245);
    doc.text(stage.title, x + 16, y + 11);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.3);
    doc.setTextColor(223, 217, 207);
    const sLines = doc.splitTextToSize(stage.description, colWidth - 12);
    doc.text(sLines, x + 6, y + 19);

    let dy = y + 32;
    for (const detail of stage.details) {
      doc.setFillColor(197, 168, 128);
      doc.circle(x + 7.2, dy - 1, 0.65, "F");
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(223, 214, 204);
      doc.text(detail, x + 10.5, dy);
      dy += 6.5;
    }
  });

  // Tailored Next Steps Box
  const nextY = 182;
  doc.setFillColor(244, 241, 234);
  doc.setDrawColor(223, 217, 207);
  doc.rect(18, nextY, pageWidth - 36, 34, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(23, 22, 21);
  doc.text("NEXT STEPS FOR YOUR CONSULTATION", 24, nextY + 9);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(90, 87, 82);
  const nextMessage = payload.requirements?.trim()
    ? `Our design team will review your ${resolveDisplayProjectType(payload)} brief for ${payload.projectLocation}—including your specific project notes—and reach out shortly to schedule your initial consultation.`
    : `Our design team will review your ${resolveDisplayProjectType(payload)} brief for ${payload.projectLocation} and reach out shortly to schedule your initial consultation and discuss spatial possibilities.`;
  const nextLines = doc.splitTextToSize(nextMessage, pageWidth - 48);
  doc.text(nextLines, 24, nextY + 15.5);

  // Verified Studio Contact Information Card
  const contactY = 222;
  doc.setFillColor(23, 22, 21);
  doc.rect(18, contactY, pageWidth - 36, 48, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(197, 168, 128);
  doc.text("DESIGN TEMPTATION — STUDIO CONTACT", 24, contactY + 10);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.2);
  doc.setTextColor(250, 248, 245);
  doc.text(`Website: ${SITE_URL}`, 24, contactY + 18.5);
  doc.text(`Email: ${BRAND.email}`, 24, contactY + 25.5);
  doc.text("WhatsApp: +91 8951022421", 24, contactY + 32.5);
  doc.text(`Address: ${BRAND.address.full}`, 24, contactY + 39.5);

  applyPageFooters(doc);

  const safeClientSlug = payload.fullName
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  const fileName = `Design-Temptation-Design-Guide-${safeClientSlug || "Studio"}.pdf`;
  doc.save(fileName);
}
