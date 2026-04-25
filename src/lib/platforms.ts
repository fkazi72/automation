import type { Platform } from "@/types/domain";

export type PublishResult = {
  status: "published" | "scheduled" | "manual_required";
  remotePostId: string | null;
  notes: string;
};

export const publishToPlatform = async ({
  platform,
  caption,
  imageUrl,
}: {
  platform: Platform;
  caption: string;
  imageUrl: string | null;
}): Promise<PublishResult> => {
  const hasApiToken = Boolean(process.env[`${platform.toUpperCase()}_API_TOKEN`]);
  if (!hasApiToken) {
    return {
      status: "manual_required",
      remotePostId: null,
      notes: `No ${platform} API token configured; saved draft (${caption.length} chars, image: ${imageUrl ? "yes" : "no"}).`,
    };
  }

  // Keep adapter simple at launch; wire full platform SDK calls when credentials are available.
  return {
    status: "scheduled",
    remotePostId: null,
    notes: `Token detected for ${platform}. Replace stub with direct API publish call.`,
  };
};
