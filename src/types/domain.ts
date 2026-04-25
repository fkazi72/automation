export const GOALS = ["leads", "awareness", "engagement", "sales"] as const;
export type Goal = (typeof GOALS)[number];

export const SUPPORTED_PLATFORMS = [
  "instagram",
  "facebook",
  "linkedin",
  "x",
] as const;
export type Platform = (typeof SUPPORTED_PLATFORMS)[number];

export type Tenant = {
  id: string;
  business_name: string;
  brand_logo_url: string | null;
  menu_with_prices: string | null;
  business_description: string;
  goal: Goal;
  platforms: Platform[];
  posting_frequency: "daily" | "weekly";
};

export type GeneratedPost = {
  caption: string;
  hashtags: string[];
  callToAction: string;
  platformNotes: string;
};
