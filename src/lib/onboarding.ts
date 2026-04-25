import { z } from "zod";

import { GOALS, SUPPORTED_PLATFORMS } from "@/types/domain";

export const onboardingSchema = z.object({
  businessName: z.string().min(2).max(120),
  brandLogoUrl: z.string().url().optional().or(z.literal("")),
  menuWithPrices: z.string().min(5).max(5000),
  businessDescription: z.string().min(20).max(5000),
  goal: z.enum(GOALS),
  platforms: z.array(z.enum(SUPPORTED_PLATFORMS)).min(1),
  postingFrequency: z.enum(["daily", "weekly"]).default("daily"),
  onboardingNotes: z.string().max(5000).optional().or(z.literal("")),
});

export type OnboardingInput = z.infer<typeof onboardingSchema>;
