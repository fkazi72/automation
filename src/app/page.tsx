import Link from "next/link";

import { OnboardingForm } from "@/components/onboarding-form";

export default function Home() {
  return (
    <div className="app-shell">
      <main className="app-main">
        <section className="hero">
          <p className="eyebrow">Vercel + Hostinger + Supabase + Google</p>
          <h1>Social Media AI Automation</h1>
          <p>
            Onboard each business once and generate daily, platform-specific posts aligned with
            goals such as leads, awareness, engagement, or sales.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href="/admin" className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white">
              Open admin dashboard
            </Link>
          </div>
          <ul>
            <li>Daily job trigger endpoint: POST /api/cron/daily-run</li>
            <li>Progress log output: Google Sheets</li>
            <li>Image asset storage: Google Drive</li>
            <li>Post history and tenant config: Supabase</li>
          </ul>
        </section>

        <OnboardingForm />
      </main>
    </div>
  );
}
