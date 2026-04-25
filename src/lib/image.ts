import { env } from "@/lib/env";
import type { Tenant } from "@/types/domain";

type ImageInput = {
  tenant: Tenant;
  platform: string;
  caption: string;
  dayLabel: string;
};

export type GeneratedImage = {
  mimeType: string;
  bytes: Buffer;
};

const toSvgBuffer = (svg: string): Buffer => Buffer.from(svg, "utf-8");

const fallbackSvg = ({ tenant, platform, caption, dayLabel }: ImageInput): string => {
  const headline = `${tenant.business_name} | ${platform.toUpperCase()}`;
  const trimmed = caption.length > 110 ? `${caption.slice(0, 107)}...` : caption;

  return `
<svg width="1080" height="1080" viewBox="0 0 1080 1080" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#113946"/>
      <stop offset="100%" stop-color="#1E5F74"/>
    </linearGradient>
  </defs>
  <rect width="1080" height="1080" fill="url(#bg)"/>
  <rect x="80" y="80" width="920" height="920" rx="30" fill="#FFF7E1" opacity="0.92"/>
  <text x="130" y="180" fill="#113946" font-family="Segoe UI, sans-serif" font-size="44" font-weight="700">${headline}</text>
  <text x="130" y="250" fill="#444" font-family="Segoe UI, sans-serif" font-size="28">${dayLabel}</text>
  <foreignObject x="130" y="300" width="820" height="520">
    <div xmlns="http://www.w3.org/1999/xhtml" style="font-family:Segoe UI,sans-serif;font-size:34px;line-height:1.35;color:#0f172a;word-wrap:break-word;">
      ${trimmed}
    </div>
  </foreignObject>
</svg>`.trim();
};

const tryRemoteImage = async (input: ImageInput): Promise<GeneratedImage | null> => {
  if (!env.huggingFaceApiKey) {
    return null;
  }

  const model = env.huggingFaceImageModel ?? "black-forest-labs/FLUX.1-schnell";
  const endpoint = `https://router.huggingface.co/hf-inference/models/${encodeURIComponent(model)}`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${env.huggingFaceApiKey}`,
    },
    body: JSON.stringify({
      inputs: [
        `Create a high-quality social media poster for ${input.tenant.business_name}.`,
        `Platform: ${input.platform}.`,
        `Caption context: ${input.caption}.`,
        `Theme day: ${input.dayLabel}.`,
        "Style: modern, clean typography, high contrast, marketing-friendly composition.",
        "Aspect ratio: square (1:1).",
      ].join(" "),
      options: {
        wait_for_model: true,
      },
    }),
  });

  if (!response.ok) {
    return null;
  }

  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.startsWith("image/")) {
    return null;
  }

  const bytes = Buffer.from(await response.arrayBuffer());
  if (bytes.length === 0) {
    return null;
  }

  return {
    mimeType: contentType,
    bytes,
  };
};

export const generatePostImage = async (input: ImageInput): Promise<GeneratedImage> => {
  const remote = await tryRemoteImage(input).catch(() => null);
  if (remote) {
    return remote;
  }

  const svg = fallbackSvg(input);
  return {
    mimeType: "image/svg+xml",
    bytes: toSvgBuffer(svg),
  };
};
