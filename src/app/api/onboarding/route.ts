import { NextResponse } from "next/server";

import { onboardingSchema } from "@/lib/onboarding";
import { getSupabaseAdmin } from "@/lib/supabase";

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const parsed = onboardingSchema.safeParse(payload);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid onboarding payload", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const input = parsed.data;
    const supabase = getSupabaseAdmin();

    const { data, error } = await supabase
      .from("tenants")
      .insert({
        business_name: input.businessName,
        brand_logo_url: input.brandLogoUrl || null,
        menu_with_prices: input.menuWithPrices,
        business_description: input.businessDescription,
        goal: input.goal,
        platforms: input.platforms,
        posting_frequency: input.postingFrequency,
        onboarding_meta: {
          notes: input.onboardingNotes || "",
        },
      })
      .select("id,business_name")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      message: "Onboarding saved successfully",
      tenant: data,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unexpected onboarding error",
      },
      { status: 500 },
    );
  }
}
