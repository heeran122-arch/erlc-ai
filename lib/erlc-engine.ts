import { searchERLCKnowledge } from "./erlc-knowledge";

export type ERLCTool = "assistant" | "clothing" | "els" | "livery" | "delivery" | "developer";

export type EngineResult = {
  reply: string;
  intent: string;
  confidence: number;
  source: "local-rules+knowledge";
};

const topics: Array<{ intent: string; keywords: string[]; response: string }> = [
  {
    intent: "clothing",
    keywords: ["clothing", "uniform", "shirt", "pants", "outfit", "apparel", "template"],
    response: "Clothing Studio\n\nI can help plan an original Roblox clothing asset. Tell me whether you need a shirt or pants design, the department or theme, colors, and patch placement. We can prepare the template brief and a preview checklist.",
  },
  {
    intent: "els",
    keywords: ["els", "lightbar", "light bar", "emergency lights", "siren lights", "lighting pattern"],
    response: "ELS Studio\n\nI can help plan emergency-light visuals for a Roblox experience you own or are authorized to edit. Tell me the vehicle type, fixture locations, colors, and desired visual pattern. I can turn that into a structured implementation plan.",
  },
  {
    intent: "livery",
    keywords: ["livery", "vehicle skin", "car design", "fleet design", "decals", "wrap"],
    response: "Livery Studio\n\nLet's define the vehicle, department, primary and secondary colors, door and hood markings, unit number format, and permitted logos. I can create a structured livery brief and placement guide.",
  },
  {
    intent: "delivery",
    keywords: ["delivery", "route", "drop off", "drop-off", "package", "mission"],
    response: "Delivery Studio\n\nI can structure a delivery mission with an eligible vehicle, pickup point, ordered destinations, objectives, reward rules, and completion conditions. Tell me the map area and mission style.",
  },
  {
    intent: "developer",
    keywords: ["lua", "luau", "script", "roblox studio", "code", "bug", "error", "debug"],
    response: "Developer Studio\n\nI can help with Roblox Studio and Luau. Share the relevant script, exact error, and where the script is located. We'll trace the issue and identify a safe fix to test in Studio.",
  },
];

const clean = (value: string) => value.toLowerCase().replace(/\s+/g, " ").trim();

function formatKnowledge(query: string): string {
  const matches = searchERLCKnowledge(query, 2);
  if (!matches.length) return "";
  return "\n\nRelevant ERLC AI knowledge:\n" + matches.map(({ entry }) =>
    `\n**${entry.title}**\n${entry.summary}\n${entry.steps.map((step, index) => `${index + 1}. ${step}`).join("\n")}${entry.cautions?.length ? "\nNotes: " + entry.cautions.join(" ") : ""}`
  ).join("\n");
}

export function runERLCEngine(input: {
  message: string;
  tool?: ERLCTool;
}): EngineResult {
  const message = clean(input.message);
  const selectedTool = input.tool && input.tool !== "assistant" ? input.tool : undefined;

  if (!message) {
    return {
      reply: "I'm ERLC AI's local prototype. Tell me what you want to create, troubleshoot, or plan.",
      intent: "empty",
      confidence: 1,
      source: "local-rules+knowledge",
    };
  }

  const match = topics.find((topic) =>
    (selectedTool ? topic.intent === selectedTool : true) &&
    topic.keywords.some((keyword) => message.includes(keyword))
  );

  if (match) {
    return {
      reply: match.response + formatKnowledge(message),
      intent: match.intent,
      confidence: 0.78,
      source: "local-rules+knowledge",
    };
  }

  if (selectedTool === "developer") {
    return {
      reply: "Developer Studio: describe the Roblox Studio feature or paste the Luau error and the relevant code. I can help reason through it, but code must be tested in Studio." + formatKnowledge(message),
      intent: "developer",
      confidence: 0.5,
      source: "local-rules+knowledge",
    };
  }

  if (selectedTool) {
    const label = selectedTool.charAt(0).toUpperCase() + selectedTool.slice(1);
    return {
      reply: `${label} Studio is selected. Describe the asset or feature, its style, and where you plan to use it.` + formatKnowledge(message),
      intent: selectedTool,
      confidence: 0.5,
      source: "local-rules+knowledge",
    };
  }

  const knowledge = formatKnowledge(message);
  if (knowledge) {
    return {
      reply: "I found relevant information in the local ERLC knowledge base." + knowledge,
      intent: "knowledge_lookup",
      confidence: 0.62,
      source: "local-rules+knowledge",
    };
  }

  return {
    reply: "I'm ERLC AI's local prototype. I currently have curated starter knowledge for Roblox Studio setup and debugging, clothing planning, emergency-lighting concepts, vehicle liveries, delivery mission design, and vehicle catalog structure. Ask about one of those topics or choose a studio. This is a local rules-and-retrieval engine, not yet a trained language model.",
    intent: "general",
    confidence: 0.4,
    source: "local-rules+knowledge",
  };
}
