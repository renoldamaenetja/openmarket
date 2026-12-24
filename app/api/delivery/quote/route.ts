import { NextResponse } from "next/server";
import { createOptionalClient } from "@/lib/supabase/server";
import { readJsonRecord, readString } from "@/lib/types";

export async function POST(request: Request) {
  const body = await readJsonRecord(request);
  const town = readString(body, "town").slice(0, 100);
  const province = readString(body, "province").slice(0, 80);
  if (!town || !province) {
    return NextResponse.json({ error: "Enter your town and province." }, { status: 400 });
  }

  try {
    const db = await createOptionalClient();
    if (!db) {
      return NextResponse.json({
        available: false,
        note: "Delivery coverage has not yet been configured. No delivery fee has been charged.",
      });
    }
    const { data, error } = await db
      .from("delivery_zones")
      .select("zone_name,fee_cents,coverage_note")
      .ilike("town", town)
      .ilike("province", province)
      .eq("is_active", true)
      .maybeSingle();
    if (error) throw error;
    if (!data) {
      return NextResponse.json({
        available: false,
        note: "Delivery coverage and fees are being confirmed as OPENMARKET launches locally.",
      });
    }
    return NextResponse.json({
      available: true,
      feeCents: data.fee_cents,
      zoneName: data.zone_name,
      note: data.coverage_note || undefined,
    });
  } catch {
    return NextResponse.json({
      available: false,
      note: "Delivery coverage has not yet been configured. No delivery fee has been charged.",
    });
  }
}
