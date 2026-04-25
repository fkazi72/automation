import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "social-media-automation",
    timestamp: new Date().toISOString(),
  });
}
