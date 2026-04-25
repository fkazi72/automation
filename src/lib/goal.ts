import type { Goal } from "@/types/domain";

export const goalInstruction = (goal: Goal): string => {
  switch (goal) {
    case "leads":
      return "Prioritize conversion intent, clear offer framing, and a strong contact CTA.";
    case "awareness":
      return "Prioritize memorable brand storytelling and broad relevance over direct selling.";
    case "engagement":
      return "Prioritize conversation starters, comments, and audience interaction prompts.";
    case "sales":
      return "Prioritize urgency, product value, and purchase-driven CTA language.";
    default:
      return "Create clear and useful social content aligned to the business objective.";
  }
};
