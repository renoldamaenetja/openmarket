import { NextResponse, type NextRequest } from "next/server";
import { createOptionalClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/account";
  if (code) {
    const supabase = await createOptionalClient();
    if (!supabase) {
      return NextResponse.redirect(new URL("/login?error=config", origin));
    }
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/account";
    if (!error) return NextResponse.redirect(new URL(safeNext, origin));
  }
  return NextResponse.redirect(new URL("/login?error=confirmation", origin));
}
