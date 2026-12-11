export type ERLCTool = "assistant" | "clothing" | "els" | "livery" | "delivery" | "developer";

export type EngineResult = {
  reply: string;
  intent: string;
  confidence: number;
  source: "local-rules";
};

const topics: Array<{ intent: string; keywords: string[]; response: string }> = [
  {
    intent: "clothing",
    keywords: ["clothing", "uniform", "shirt", "pants", "outfit", "apparel"],
    response: "Clothing Studio\n\nI can help plan a Roblox uniform. Start with the department or organization, shirt and pants colors, badge or patch placement, and whether you need a classic clothing template or a visual concept. I can prepare a design specification, but the exported template still needs to be checked in Roblox before use.",
  },
  {
    intent: "els",
    keywords: ["els", "lightbar", "light bar", "emergency lights", "siren lights", "lighting pattern"],
    response: "ELS Studio\n\nI can help design an emergency-lighting concept for your own Roblox experience. Tell me the vehicle type, light colors, equipment locations, and the style you want. I can turn that into a clear pattern plan or Luau implementation outline. I cannot inspect or modify ER:LC's private systems.",
  },
  {
    intent: "livery",
    keywords: ["livery", "vehicle skin", "car design", "fleet design", "decals", "wrap"],
    response: "Livery Studio\n\nLet's define the fleet design: vehicle make or type, department name, primary and secondary colors, door markings, unit number format, and any permitted logos. I can create a structured livery brief and placement guide. Use only artwork and logos you have permission to use.",
  },
  {
    intent: "delivery",
    keywords: ["delivery", "route", "drop off", "drop-off", "package", "mission"],
    response: "Delivery Studio\n\nI can build a delivery mission plan with a start point, destinations, objectives, time limits, rewards, and optional story events. Share the map or area you are designing for and I can format the mission into steps suitable for your own Roblox experience.",
  },
  {
    intent: "developer",
    keywords: ["lua", "luau", "script", "roblox studio", "code", "bug", "error"],
    response: "Developer Studio\n\nI can help with Roblox Studio and Luau. Send the script, the exact error, and where the script is located (ServerScriptService, StarterPlayerScripts, a Tool, or another location). I will explain the fix and identify what needs testing in Studio.",
  },
];

const clean = (value: string) => value.toLowerCase().replace(/\s+/g, " ").trim();

export function runERLCEngine(input: {
  message: string;
  tool?: ERLCTool;
}): EngineResult {
  const message = clean(input.message);
  const selectedTool = input.tool && input.tool !== "assistant" ? input.tool : undefined;

  if (!message) {
    return {
      reply: "I'm ERLC AI's local prototype engine. Tell me what you want to create or build.",
      intent: "empty",
      confidence: 1,
      source: "local-rules",
    };
  }

  const match = topics.find((topic) =>
    (selectedTool ? topic.intent === selectedTool : true) &&
    topic.keywords.some((keyword) => message.includes(keyword))
  );

  if (match) {
    return {
      reply: match.response,
      intent: match.intent,
      confidence: 0.72,
      source: "local-rules",
    };
  }

  if (selectedTool) {
    const label = selectedTool.charAt(0).toUpperCase() + selectedTool.slice(1);
    return {
      reply: `${label} Studio is ready. Describe the asset or feature you want, its style, and where you plan to use it. I will turn the details into a structured starting plan. This prototype uses local rules and does not yet generate files or images.`,
      intent: selectedTool,
      confidence: 0.45,
      source: "local-rules",
    };
  }

  return {
    reply: "I'm ERLC AI's first local engine prototype. I can currently recognize requests about Roblox clothing, ELS concepts, vehicle liveries, delivery missions, and Luau development. Pick a studio or tell me which of those you are working on. This version runs on our own rules and knowledge code; it is not a trained language model yet.",
    intent: "general",
    confidence: 0.35,
    source: "local-rules",
  };
}
