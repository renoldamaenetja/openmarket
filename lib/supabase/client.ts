import { createBrowserClient } from "@supabase/ssr";
import { getSupabaseEnv } from "@/lib/supabase/config";

export function createClient() {
  const env = getSupabaseEnv();
  if (!env) {
    throw new Error("Supabase is not configured. Copy .env.example to .env.local and restart the server.");
  }
  return createBrowserClient(env.url, env.key);
}
