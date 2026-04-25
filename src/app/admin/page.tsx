import Link from "next/link";

import { loadAdminDashboard } from "@/lib/admin";
import { hasAdminAuthConfig } from "@/lib/env";

const formatDate = (value: string) =>
  new Date(value).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

const summaryCard = (label: string, value: number, accent: string) => (
  <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
    <p className="text-sm font-medium text-slate-500">{label}</p>
    <p className={`mt-2 text-3xl font-semibold ${accent}`}>{value}</p>
  </div>
);

export default async function AdminPage() {
  const dashboard = await loadAdminDashboard();
  const adminAuthReady = hasAdminAuthConfig();

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_#e6f6f2_0%,_transparent_30%),linear-gradient(180deg,_#f5efe4_0%,_#f8f4eb_100%)] px-4 py-8 text-slate-900">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
        <section className="rounded-[28px] border border-[#e6d8bf] bg-white/85 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-teal-700">
                Operations Console
              </p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight md:text-4xl">
                Social Media AI Admin Dashboard
              </h1>
              <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600 md:text-base">
                Track tenants, generated posts, and cron runs from one place. This stays lightweight
                so it can run on free tiers while you validate the workflow.
              </p>
            </div>
            <div className="flex gap-3 text-sm font-medium">
              <Link
                href="/"
                className="rounded-full border border-slate-300 px-4 py-2 transition hover:bg-slate-50"
              >
                Back to onboarding
              </Link>
            </div>
          </div>
        </section>

        {!adminAuthReady ? (
          <section className="rounded-[24px] border border-amber-200 bg-amber-50 p-5 text-amber-950">
            <h2 className="text-lg font-semibold">Local preview mode</h2>
            <p className="mt-2 text-sm leading-6">
              Admin auth is not configured, so this dashboard is open for local testing. Add{" "}
              <span className="font-mono">ADMIN_BASIC_AUTH_USER</span> and{" "}
              <span className="font-mono">ADMIN_BASIC_AUTH_PASSWORD</span> before deployment.
            </p>
          </section>
        ) : null}

        {!dashboard.configured ? (
          <section className="rounded-[24px] border border-amber-200 bg-amber-50 p-5 text-amber-950">
            <h2 className="text-lg font-semibold">Supabase not configured yet</h2>
            <p className="mt-2 text-sm leading-6">
              Add <span className="font-mono">SUPABASE_URL</span> and{" "}
              <span className="font-mono">SUPABASE_SERVICE_ROLE_KEY</span> in <span className="font-mono">.env.local</span>.
              Then run the SQL file at <span className="font-mono">supabase/schema.sql</span>.
            </p>
          </section>
        ) : (
          <>
            <section className="grid gap-4 md:grid-cols-4">
              {summaryCard("Tenants", dashboard.counts.tenants, "text-teal-700")}
              {summaryCard("Active tenants", dashboard.counts.activeTenants, "text-emerald-700")}
              {summaryCard("Recent posts", dashboard.counts.posts, "text-indigo-700")}
              {summaryCard("Daily runs", dashboard.counts.runs, "text-amber-700")}
            </section>

            <section className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold">Tenants</h2>
                  <p className="text-sm text-slate-500">Latest onboarded businesses and their goals.</p>
                </div>
              </div>
              <div className="mt-4 overflow-x-auto">
                <table className="min-w-full border-separate border-spacing-0 text-left text-sm">
                  <thead>
                    <tr className="text-slate-500">
                      <th className="border-b border-slate-200 px-3 py-3 font-medium">Business</th>
                      <th className="border-b border-slate-200 px-3 py-3 font-medium">Goal</th>
                      <th className="border-b border-slate-200 px-3 py-3 font-medium">Platforms</th>
                      <th className="border-b border-slate-200 px-3 py-3 font-medium">Frequency</th>
                      <th className="border-b border-slate-200 px-3 py-3 font-medium">Status</th>
                      <th className="border-b border-slate-200 px-3 py-3 font-medium">Created</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dashboard.tenants.map((tenant) => (
                      <tr key={tenant.id} className="text-slate-700">
                        <td className="border-b border-slate-100 px-3 py-3 font-medium">
                          {tenant.business_name}
                        </td>
                        <td className="border-b border-slate-100 px-3 py-3 capitalize">{tenant.goal}</td>
                        <td className="border-b border-slate-100 px-3 py-3 capitalize">
                          {tenant.platforms.join(", ")}
                        </td>
                        <td className="border-b border-slate-100 px-3 py-3 capitalize">
                          {tenant.posting_frequency}
                        </td>
                        <td className="border-b border-slate-100 px-3 py-3">
                          <span className={tenant.is_active ? "text-emerald-700" : "text-slate-500"}>
                            {tenant.is_active ? "Active" : "Paused"}
                          </span>
                        </td>
                        <td className="border-b border-slate-100 px-3 py-3">{formatDate(tenant.created_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="text-xl font-semibold">Recent posts</h2>
                <p className="text-sm text-slate-500">Generated content and asset status by platform.</p>
                <div className="mt-4 overflow-x-auto">
                  <table className="min-w-full border-separate border-spacing-0 text-left text-sm">
                    <thead>
                      <tr className="text-slate-500">
                        <th className="border-b border-slate-200 px-3 py-3 font-medium">Platform</th>
                        <th className="border-b border-slate-200 px-3 py-3 font-medium">Date</th>
                        <th className="border-b border-slate-200 px-3 py-3 font-medium">Status</th>
                        <th className="border-b border-slate-200 px-3 py-3 font-medium">Caption</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dashboard.posts.map((post) => (
                        <tr key={post.id} className="text-slate-700">
                          <td className="border-b border-slate-100 px-3 py-3 capitalize">{post.platform}</td>
                          <td className="border-b border-slate-100 px-3 py-3">{post.post_date}</td>
                          <td className="border-b border-slate-100 px-3 py-3 capitalize">{post.status}</td>
                          <td className="border-b border-slate-100 px-3 py-3">
                            <p className="max-w-[340px] truncate">{post.caption}</p>
                            <p className="text-xs text-slate-500">
                              {post.image_url ? "Image saved" : "No image URL yet"}
                            </p>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="text-xl font-semibold">Daily runs</h2>
                <p className="text-sm text-slate-500">Cron execution history and health signals.</p>
                <div className="mt-4 overflow-x-auto">
                  <table className="min-w-full border-separate border-spacing-0 text-left text-sm">
                    <thead>
                      <tr className="text-slate-500">
                        <th className="border-b border-slate-200 px-3 py-3 font-medium">Run date</th>
                        <th className="border-b border-slate-200 px-3 py-3 font-medium">Status</th>
                        <th className="border-b border-slate-200 px-3 py-3 font-medium">Processed</th>
                        <th className="border-b border-slate-200 px-3 py-3 font-medium">Failed</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dashboard.runs.map((run) => (
                        <tr key={run.id} className="text-slate-700">
                          <td className="border-b border-slate-100 px-3 py-3">{run.run_date}</td>
                          <td className="border-b border-slate-100 px-3 py-3 capitalize">{run.status}</td>
                          <td className="border-b border-slate-100 px-3 py-3">
                            {run.processed_tenants}/{run.total_tenants}
                          </td>
                          <td className="border-b border-slate-100 px-3 py-3">{run.failed_tenants}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}