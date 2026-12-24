import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getSupabaseEnv } from "@/lib/supabase/config";

interface CookieToSet {
  name: string;
  value: string;
  options: CookieOptions;
}

const SUPABASE_FETCH_TIMEOUT_MS = 4500;

async function fetchWithTimeout(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), SUPABASE_FETCH_TIMEOUT_MS);
  try {
    return await fetch(input, { ...init, signal: init?.signal ?? controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export async function createClient() {
  const env = getSupabaseEnv();
  if (!env) throw new Error("Supabase environment variables are missing.");
  const cookieStore = cookies();

  return createServerClient(env.url, env.key, {
    global: {
      fetch: fetchWithTimeout,
    },
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet: CookieToSet[]) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Server Components cannot write cookies. middleware.ts refreshes sessions.
        }
      },
    },
  });
}

export async function createOptionalClient() {
  if (!getSupabaseEnv()) return null;
  return createClient();
}
