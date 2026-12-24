import { NextResponse } from "next/server";
import { createOptionalClient } from "@/lib/supabase/server";
import { isValidUuid } from "@/lib/types";

export async function POST(request: Request) {
  const supabase = await createOptionalClient();
  if (!supabase) {
    return NextResponse.json(
      {
        error: "Please sign in before checkout. Secure checkout is being prepared.",
        code: "AUTH_REQUIRED",
        noChargeTaken: true,
      },
      { status: 401 }
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json(
      {
        error: "Please sign in before checkout.",
        code: "AUTH_REQUIRED",
        noChargeTaken: true,
      },
      { status: 401 }
    );
  }

  const idempotencyKey = request.headers.get("Idempotency-Key") ?? "";
  if (!isValidUuid(idempotencyKey)) {
    return NextResponse.json(
      {
        error: "A valid payment-attempt reference is required.",
        code: "INVALID_IDEMPOTENCY_KEY",
        noChargeTaken: true,
      },
      { status: 400 }
    );
  }

  // Provider integration is deliberately fail-closed. Never create an order or charge a
  // customer until a verified provider adapter and signed webhook handler are configured.
  if (
    !process.env.OMNEA_SECRET_KEY ||
    !process.env.OMNEA_API_BASE_URL ||
    !process.env.OMNEA_WEBHOOK_SECRET
  ) {
    return NextResponse.json(
      {
        error: "Secure checkout is being prepared. No payment was taken.",
        code: "PAYMENT_NOT_CONFIGURED",
        noChargeTaken: true,
      },
      { status: 503 }
    );
  }

  return NextResponse.json(
    {
      error: "Payment provider adapter is not yet enabled. No payment was taken.",
      code: "PAYMENT_NOT_ENABLED",
      noChargeTaken: true,
    },
    { status: 503 }
  );
}
