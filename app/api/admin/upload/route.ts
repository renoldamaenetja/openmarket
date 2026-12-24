import { NextResponse } from "next/server";
import { createOptionalClient } from "@/lib/supabase/server";
import { storeProductImage } from "@/lib/storage";

export async function POST(request: Request) {
  const db = await createOptionalClient();
  if (!db) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: staff } = await db.rpc("current_user_is_staff");
  if (!staff) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const formData = await request.formData().catch(() => null);
  const entry = formData?.get("file");
  if (!(entry instanceof File)) {
    return NextResponse.json({ error: "Choose an image file to upload." }, { status: 400 });
  }

  const stored = await storeProductImage(entry, db);
  if (!stored.ok) {
    return NextResponse.json({ error: stored.error }, { status: 400 });
  }

  return NextResponse.json(stored.asset, { status: 201 });
}
