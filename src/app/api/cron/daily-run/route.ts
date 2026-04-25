import { NextResponse } from "next/server";

import { runDailyAutomation } from "@/lib/jobs";
import { assertCronAuthorized } from "@/lib/security";

export async function POST(request: Request) {
  try {
    const incomingSecret = request.headers.get("x-cron-secret");
    assertCronAuthorized(incomingSecret);

    const result = await runDailyAutomation("hostinger-cron");
    return NextResponse.json({ ok: true, result });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Cron run failed",
      },
      { status: 401 },
    );
  }
}
