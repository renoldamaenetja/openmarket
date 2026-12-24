import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseEnv } from "@/lib/supabase/config";

interface CookieToSet {
  name: string;
  value: string;
  options: CookieOptions;
}

const PROTECTED_PREFIXES = ["/account", "/orders", "/supplier/dashboard", "/supplier/products", "/supplier/lastcall", "/supplier/unsold-stock", "/admin", "/api/admin", "/api/supplier", "/api/notifications", "/api/checkout"];

function hasSupabaseAuthCookie(request: NextRequest): boolean {
  return request.cookies.getAll().some((cookie) => cookie.name.startsWith("sb-") && cookie.name.includes("auth-token"));
}

function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

export async function updateSession(request: NextRequest): Promise<NextResponse> {
  let response = NextResponse.next({ request });
  const env = getSupabaseEnv();
  if (!env) return response;

  const { pathname } = request.nextUrl;
  // Skip remote auth verification on public pages when the visitor has no Supabase session cookie.
  // This removes a network round-trip on every public page navigation and link prefetch.
  if (!hasSupabaseAuthCookie(request) && !isProtectedPath(pathname)) {
    return response;
  }

  const supabase = createServerClient(env.url, env.key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet: CookieToSet[]) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
      },
    },
  });

  // Validates/refreshes the signed-in user's claims; do not trust a raw session cookie.
  try {
    await supabase.auth.getClaims();
  } catch {
    // Allow public pages to render if Supabase is temporarily unreachable.
  }
  return response;
}
