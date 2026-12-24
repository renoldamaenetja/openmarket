import { NextResponse } from "next/server";
import { createOptionalClient } from "@/lib/supabase/server";
import { isValidUuid, readJsonRecord, readString } from "@/lib/types";

export async function GET() {
  const db = await createOptionalClient();
  if (!db) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data, error } = await db
    .from("notifications")
    .select("id,title,body,read_at,created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    return NextResponse.json({ error: "Could not load notifications" }, { status: 400 });
  }
  return NextResponse.json({ notifications: data ?? [] });
}

export async function PATCH(request: Request) {
  const db = await createOptionalClient();
  if (!db) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await readJsonRecord(request);
  const now = new Date().toISOString();

  if (body?.markAll === true) {
    const { error } = await db
      .from("notifications")
      .update({ read_at: now })
      .eq("user_id", user.id)
      .is("read_at", null);
    if (error) {
      return NextResponse.json({ error: "Could not update notifications" }, { status: 400 });
    }
    return NextResponse.json({ ok: true });
  }

  const id = readString(body, "id");
  if (!isValidUuid(id)) {
    return NextResponse.json({ error: "Valid notification id required" }, { status: 400 });
  }

  const { data, error } = await db
    .from("notifications")
    .update({ read_at: now })
    .eq("id", id)
    .eq("user_id", user.id)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    return NextResponse.json({ error: "Could not update notification" }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}
