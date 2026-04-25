import { hasSupabaseConfig } from "@/lib/env";
import { getSupabaseAdmin } from "@/lib/supabase";

type TenantRow = {
  id: string;
  business_name: string;
  goal: string;
  platforms: string[];
  posting_frequency: string;
  is_active: boolean;
  created_at: string;
};

type PostRow = {
  id: string;
  tenant_id: string;
  platform: string;
  post_date: string;
  status: string;
  caption: string;
  image_url: string | null;
  created_at: string;
};

type RunRow = {
  id: number;
  run_date: string;
  triggered_by: string;
  status: string;
  total_tenants: number;
  processed_tenants: number;
  failed_tenants: number;
  created_at: string;
};

export const loadAdminDashboard = async () => {
  if (!hasSupabaseConfig()) {
    return {
      configured: false,
      tenants: [] as TenantRow[],
      posts: [] as PostRow[],
      runs: [] as RunRow[],
      counts: {
        tenants: 0,
        activeTenants: 0,
        posts: 0,
        runs: 0,
      },
    };
  }

  const supabase = getSupabaseAdmin();

  const [tenantsResult, postsResult, runsResult] = await Promise.all([
    supabase
      .from("tenants")
      .select("id,business_name,goal,platforms,posting_frequency,is_active,created_at")
      .order("created_at", { ascending: false })
      .limit(20),
    supabase
      .from("content_posts")
      .select("id,tenant_id,platform,post_date,status,caption,image_url,created_at")
      .order("created_at", { ascending: false })
      .limit(20),
    supabase
      .from("daily_runs")
      .select("id,run_date,triggered_by,status,total_tenants,processed_tenants,failed_tenants,created_at")
      .order("created_at", { ascending: false })
      .limit(20),
  ]);

  const tenants = (tenantsResult.data ?? []) as TenantRow[];
  const posts = (postsResult.data ?? []) as PostRow[];
  const runs = (runsResult.data ?? []) as RunRow[];

  return {
    configured: true,
    tenants,
    posts,
    runs,
    counts: {
      tenants: tenants.length,
      activeTenants: tenants.filter((tenant) => tenant.is_active).length,
      posts: posts.length,
      runs: runs.length,
    },
  };
};