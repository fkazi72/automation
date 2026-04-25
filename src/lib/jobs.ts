import { generatePlatformPost } from "@/lib/content";
import { appendProgressToSheet, uploadToDrive } from "@/lib/google";
import { generatePostImage } from "@/lib/image";
import { publishToPlatform } from "@/lib/platforms";
import { getSupabaseAdmin } from "@/lib/supabase";
import type { Platform, Tenant } from "@/types/domain";

type RunResult = {
  runId: number;
  totalTenants: number;
  processedTenants: number;
  failedTenants: number;
};

type TenantRow = {
  id: string;
  business_name: string;
  brand_logo_url: string | null;
  menu_with_prices: string | null;
  business_description: string;
  goal: Tenant["goal"];
  platforms: Platform[];
  posting_frequency: Tenant["posting_frequency"];
};

const toTenant = (row: TenantRow): Tenant => ({
  id: row.id,
  business_name: row.business_name,
  brand_logo_url: row.brand_logo_url,
  menu_with_prices: row.menu_with_prices,
  business_description: row.business_description,
  goal: row.goal,
  platforms: row.platforms,
  posting_frequency: row.posting_frequency,
});

const todayIsoDate = (): string => new Date().toISOString().slice(0, 10);

const processTenant = async (tenant: Tenant): Promise<void> => {
  const supabase = getSupabaseAdmin();
  const postDate = todayIsoDate();
  const dayLabel = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  });

  for (const platform of tenant.platforms) {
    const generated = await generatePlatformPost({ tenant, platform, dayLabel });
    const image = await generatePostImage({
      tenant,
      platform,
      caption: generated.caption,
      dayLabel,
    });

    const drive = await uploadToDrive({
      fileName: `${tenant.business_name}-${platform}-${postDate}.${image.mimeType.includes("svg") ? "svg" : "png"}`,
      mimeType: image.mimeType,
      bytes: image.bytes,
    });

    const publish = await publishToPlatform({
      platform,
      caption: generated.caption,
      imageUrl: drive.webViewLink,
    });

    const { data: postData, error: insertError } = await supabase
      .from("content_posts")
      .upsert(
        {
          tenant_id: tenant.id,
          platform,
          post_date: postDate,
          goal: tenant.goal,
          caption: generated.caption,
          hashtags: generated.hashtags,
          image_url: drive.webViewLink,
          drive_file_id: drive.fileId,
          status: publish.status,
          metadata: {
            callToAction: generated.callToAction,
            platformNotes: generated.platformNotes,
            publishNotes: publish.notes,
          },
        },
        { onConflict: "tenant_id,platform,post_date" },
      )
      .select("id")
      .single();

    if (insertError) {
      throw insertError;
    }

    await appendProgressToSheet({
      tenantName: tenant.business_name,
      platform,
      postDate,
      status: publish.status,
      postId: postData.id,
      error: null,
    });
  }
};

export const runDailyAutomation = async (triggeredBy: string): Promise<RunResult> => {
  const supabase = getSupabaseAdmin();

  const { data: runRow, error: runInsertError } = await supabase
    .from("daily_runs")
    .insert({
      run_date: todayIsoDate(),
      triggered_by: triggeredBy,
      status: "started",
    })
    .select("id")
    .single();

  if (runInsertError) {
    throw runInsertError;
  }

  const runId = runRow.id as number;

  const { data: tenantRows, error: tenantError } = await supabase
    .from("tenants")
    .select(
      "id,business_name,brand_logo_url,menu_with_prices,business_description,goal,platforms,posting_frequency",
    )
    .eq("is_active", true);

  if (tenantError) {
    throw tenantError;
  }

  const tenants = (tenantRows ?? []) as TenantRow[];
  let processed = 0;
  let failed = 0;

  for (const tenantRow of tenants) {
    try {
      await processTenant(toTenant(tenantRow));
      processed += 1;
    } catch (error) {
      failed += 1;
      await appendProgressToSheet({
        tenantName: tenantRow.business_name,
        platform: "all",
        postDate: todayIsoDate(),
        status: "failed",
        postId: "N/A",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  await supabase
    .from("daily_runs")
    .update({
      status: failed > 0 ? "completed_with_errors" : "completed",
      total_tenants: tenants.length,
      processed_tenants: processed,
      failed_tenants: failed,
    })
    .eq("id", runId);

  return {
    runId,
    totalTenants: tenants.length,
    processedTenants: processed,
    failedTenants: failed,
  };
};
