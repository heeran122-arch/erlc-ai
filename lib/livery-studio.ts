export type LiveryStyle = "modern" | "classic" | "stealth" | "high-visibility" | "minimal";
export type LogoUsage = "original" | "licensed" | "none";

export type LiveryRequest = {
  vehicle: string;
  department: string;
  style: LiveryStyle;
  colors: { primary: string; secondary: string; accent: string };
  unitNumber: string;
  markings: string[];
  logoUsage: LogoUsage;
};

export type LiveryPlan = {
  title: string;
  vehicle: string;
  department: string;
  style: LiveryStyle;
  palette: LiveryRequest["colors"];
  unitNumber: string;
  logoUsage: LogoUsage;
  placements: Array<{ area: string; treatment: string }>;
  readabilityNotes: string[];
  previewChecklist: string[];
  exportNotes: string[];
};

const styles = new Set<LiveryStyle>(["modern", "classic", "stealth", "high-visibility", "minimal"]);
const logoOptions = new Set<LogoUsage>(["original", "licensed", "none"]);
const hexColor = /^#[0-9a-fA-F]{6}$/;

function cleanText(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export function createLiveryPlan(input: unknown):
  | { ok: true; plan: LiveryPlan }
  | { ok: false; errors: string[] } {
  if (!input || typeof input !== "object") {
    return { ok: false, errors: ["Provide a livery design request."] };
  }

  const data = input as Partial<LiveryRequest>;
  const vehicle = cleanText(data.vehicle, 80);
  const department = cleanText(data.department, 80);
  const unitNumber = cleanText(data.unitNumber, 16);
  const errors: string[] = [];

  if (!vehicle) errors.push("Choose a vehicle model.");
  if (!department) errors.push("Enter a department or fleet identity.");
  if (!unitNumber) errors.push("Enter a unit number or callsign.");
  if (!data.style || !styles.has(data.style)) errors.push("Choose a supported livery style.");
  if (!data.logoUsage || !logoOptions.has(data.logoUsage)) errors.push("Choose how logos will be used.");

  const colors = data.colors;
  if (!colors || !hexColor.test(colors.primary || "")) errors.push("Primary color must be a six-digit hex color.");
  if (!colors || !hexColor.test(colors.secondary || "")) errors.push("Secondary color must be a six-digit hex color.");
  if (!colors || !hexColor.test(colors.accent || "")) errors.push("Accent color must be a six-digit hex color.");

  const markings = Array.isArray(data.markings)
    ? data.markings.map((item) => cleanText(item, 48)).filter(Boolean).slice(0, 12)
    : [];
  if (Array.isArray(data.markings) && data.markings.length > 12) {
    errors.push("Use no more than 12 markings.");
  }
  if (errors.length) return { ok: false, errors };

  const style = data.style as LiveryStyle;
  const logoUsage = data.logoUsage as LogoUsage;
  const palette = {
    primary: colors!.primary.toUpperCase(),
    secondary: colors!.secondary.toUpperCase(),
    accent: colors!.accent.toUpperCase(),
  };

  const placements = [
    { area: "Front doors", treatment: `Department identity and ${department} wordmark, balanced around the door handle.` },
    { area: "Rear doors / quarter panels", treatment: `Unit identifier ${unitNumber}, sized for quick recognition.` },
    { area: "Hood", treatment: "Keep the hood treatment simple, centered, and readable from an elevated camera." },
    { area: "Side profile", treatment: `${style} stripe system using the primary and secondary colors, with the accent color used sparingly.` },
    { area: "Rear", treatment: "Repeat essential fleet identity and unit number without overcrowding the trunk or tailgate." },
  ];

  if (markings.length) {
    placements.push({ area: "Requested markings", treatment: markings.join(", ") });
  }
  if (logoUsage === "none") {
    placements.push({ area: "Badge area", treatment: "Use a text-only department identifier; do not add a logo." });
  } else {
    placements.push({ area: "Badge area", treatment: logoUsage === "original"
      ? "Use an original badge created for this project."
      : "Use only a logo or badge for which you have permission or a valid license." });
  }

  const plan: LiveryPlan = {
    title: `${department} | ${vehicle} | ${unitNumber}`,
    vehicle,
    department,
    style,
    palette,
    unitNumber,
    logoUsage,
    placements,
    readabilityNotes: [
      "Maintain strong contrast between text and the panel beneath it.",
      "Keep small text and thin stripes thick enough to read at normal gameplay distance.",
      "Avoid placing important text across door seams, handles, or curved panel edges.",
    ],
    previewChecklist: [
      "Check driver-side and passenger-side views.",
      "Check front, rear, and three-quarter views.",
      "Check the livery under daylight, shade, and night lighting.",
      "Confirm all markings remain legible at normal camera distance.",
    ],
    exportNotes: [
      "Match the artwork to the exact vehicle UV or decal layout before exporting.",
      "Keep a layered editable source file and a separate final texture export.",
      "Use original artwork or assets you have permission to use.",
    ],
  };

  return { ok: true, plan };
}
