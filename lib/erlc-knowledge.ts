export type KnowledgeEntry = {
  id: string;
  title: string;
  category: "roblox-studio" | "clothing" | "els" | "livery" | "delivery" | "vehicles";
  keywords: string[];
  summary: string;
  steps: string[];
  cautions?: string[];
};

/**
 * Curated starter knowledge for ERLC AI.
 * Keep entries factual, platform-safe, and limited to workflows users can
 * perform in experiences they own or are authorized to edit.
 */
export const ERLC_KNOWLEDGE: KnowledgeEntry[] = [
  {
    id: "studio-project-setup",
    title: "Set up a Roblox Studio project",
    category: "roblox-studio",
    keywords: ["studio", "new project", "experience", "place", "publish", "project setup"],
    summary: "A clean project starts with a clear place structure, tested scripts, and regular saves.",
    steps: [
      "Create or open an experience you own or have permission to edit.",
      "Use Explorer and Properties to keep scripts, assets, and UI organized.",
      "Keep server logic in ServerScriptService and shared modules in ReplicatedStorage when appropriate.",
      "Test changes with Studio play-testing before publishing.",
      "Publish a version after a successful test and keep a short change log."
    ]
  },
  {
    id: "luau-debug-basics",
    title: "Debug a Luau script",
    category: "roblox-studio",
    keywords: ["luau", "lua", "script", "error", "bug", "debug", "output", "nil"],
    summary: "Debug from the first Output error, then check object names, script location, and server/client context.",
    steps: [
      "Open View, then Output, and reproduce the issue.",
      "Read the first relevant error and note its script name and line number.",
      "Check that every referenced Instance exists and that names match exactly.",
      "Confirm whether the code belongs on the server or client.",
      "Make one change at a time and test again."
    ],
    cautions: ["Never place secret tokens or passwords in replicated client scripts."]
  },
  {
    id: "clothing-template-workflow",
    title: "Plan a Roblox classic clothing design",
    category: "clothing",
    keywords: ["clothing", "shirt", "pants", "uniform", "template", "apparel", "outfit"],
    summary: "Classic clothing uses separate shirt and pants templates. Plan the design before exporting and test it on an avatar.",
    steps: [
      "Choose whether the asset is a shirt or pants item.",
      "Record the base colors and the placement of stripes, pockets, patches, and text.",
      "Create original artwork on the matching Roblox template.",
      "Check alignment on a preview avatar, especially seams and sleeve or leg edges.",
      "Export and upload only artwork you created or are authorized to use."
    ]
  },
  {
    id: "els-design-workflow",
    title: "Plan an emergency lighting setup",
    category: "els",
    keywords: ["els", "lightbar", "light bar", "emergency lights", "lighting", "flash pattern"],
    summary: "A lighting plan documents fixture locations, colors, and timing before implementation in an experience you control.",
    steps: [
      "List each fixture location, such as roof bar, grille, rear window, and rear deck.",
      "Specify the colors assigned to each fixture.",
      "Describe the pattern in plain language, such as alternating sides or synchronized groups.",
      "Implement the visual effect in your own Roblox experience with server-authorized state changes.",
      "Test visibility, performance, and accessibility at different camera distances."
    ],
    cautions: ["This guidance is for original Roblox experiences you own or are authorized to edit, not private systems in someone else's game."]
  },
  {
    id: "vehicle-livery-planning",
    title: "Plan a vehicle livery",
    category: "livery",
    keywords: ["livery", "vehicle skin", "wrap", "decals", "fleet graphics", "car design"],
    summary: "A useful livery brief defines the vehicle, color palette, markings, and placement rules.",
    steps: [
      "Identify the vehicle model and the texture or decal workflow it supports.",
      "Choose primary, secondary, and accent colors.",
      "Specify door, hood, roof, and rear markings separately.",
      "Keep unit numbers and small text readable at normal gameplay distance.",
      "Preview the design from all sides and use only original or licensed logos."
    ]
  },
  {
    id: "delivery-mission-design",
    title: "Design a delivery mission",
    category: "delivery",
    keywords: ["delivery", "package", "dropoff", "drop-off", "route", "mission", "destination"],
    summary: "A delivery mission can be represented as data: vehicle, pickup, ordered stops, reward, and completion conditions.",
    steps: [
      "Choose an eligible vehicle from the project's approved vehicle catalog.",
      "Define one pickup location and an ordered list of drop-off locations.",
      "Set a clear objective and optional time limit.",
      "Define reward rules and what happens if a stop is skipped.",
      "Test the route for reachable destinations and a clear completion state."
    ]
  },
  {
    id: "vehicle-catalog-data",
    title: "Structure a vehicle catalog",
    category: "vehicles",
    keywords: ["vehicle", "car", "suv", "truck", "sedan", "catalog", "image", "delivery vehicle"],
    summary: "Store each vehicle as a record so delivery missions can select vehicles consistently.",
    steps: [
      "Give each vehicle a stable ID and display name.",
      "Record its category and whether it is enabled for delivery missions.",
      "Store an image URL only when the image is accessible and permitted for reuse.",
      "Keep source and permission notes with each imported image.",
      "Validate every catalog record before making it selectable."
    ],
    cautions: ["Do not assume a Drive link grants permission to reuse its images."]
  }
];

const normalize = (value: string) =>
  value.toLowerCase().replace(/[^a-z0-9\s-]/g, " ").replace(/\s+/g, " ").trim();

export function searchERLCKnowledge(query: string, limit = 3): Array<{ entry: KnowledgeEntry; score: number }> {
  const normalized = normalize(query);
  if (!normalized) return [];
  const words = new Set(normalized.split(" ").filter((word) => word.length > 2));

  return ERLC_KNOWLEDGE.map((entry) => {
    const title = normalize(entry.title);
    const haystack = normalize([entry.title, entry.summary, ...entry.keywords, ...entry.steps].join(" "));
    let score = normalized.includes(title) ? 5 : 0;
    for (const word of words) {
      if (entry.keywords.some((keyword) => normalize(keyword).includes(word))) score += 3;
      else if (haystack.includes(word)) score += 1;
    }
    return { entry, score };
  })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.entry.title.localeCompare(b.entry.title))
    .slice(0, Math.max(1, limit));
}
