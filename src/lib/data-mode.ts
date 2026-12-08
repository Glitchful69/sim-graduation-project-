// OWNER: Person 1. The two global switches. Never hardcode a mode elsewhere.
export const DATA_MODE: "mock" | "live" =
  process.env.NEXT_PUBLIC_DATA_MODE === "live" ? "live" : "mock";
export const isLive = DATA_MODE === "live";
export const isMock = !isLive;

// AI_MODE is server-only (API routes). On the client it is always "mock"; do not read it in components.
export const AI_MODE: "mock" | "live" = process.env.AI_MODE === "live" ? "live" : "mock";
export const isAiLive = AI_MODE === "live";
