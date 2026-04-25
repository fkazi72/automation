import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import { getSupabaseConfig } from "@/lib/env";

let cachedClient: SupabaseClient | null = null;

export const getSupabaseAdmin = (): SupabaseClient => {
  if (cachedClient) {
    return cachedClient;
  }

  const { url, serviceRoleKey } = getSupabaseConfig();
  cachedClient = createClient(url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  return cachedClient;
};
