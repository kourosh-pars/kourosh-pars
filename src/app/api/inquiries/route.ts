import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import type { InquiryPayload } from "@/lib/types";

const MAX_LENGTHS = {
  name: 120,
  phone: 32,
  company: 160,
  service: 120,
  billboardCode: 32,
  message: 3000,
} as const;

function clean(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function POST(request: Request) {
  let body: Partial<InquiryPayload>;
  try {
    body = (await request.json()) as Partial<InquiryPayload>;
  } catch {
    return NextResponse.json(
      { ok: false, error: "درخواست نامعتبر است." },
      { status: 400 },
    );
  }

  const payload: InquiryPayload = {
    name: clean(body.name, MAX_LENGTHS.name),
    phone: clean(body.phone, MAX_LENGTHS.phone),
    company: clean(body.company, MAX_LENGTHS.company),
    service: clean(body.service, MAX_LENGTHS.service),
    billboardCode: clean(body.billboardCode, MAX_LENGTHS.billboardCode),
    message: clean(body.message, MAX_LENGTHS.message),
  };

  if (payload.name.length < 2) {
    return NextResponse.json(
      { ok: false, error: "لطفاً نام و نام خانوادگی را وارد کنید." },
      { status: 400 },
    );
  }

  // Accepts Iranian mobile numbers, landlines with area code, or +98 formats.
  // Persian and Arabic-Indic digits are normalised to Latin first.
  const normalizedPhone = payload.phone
    .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)));
  const phoneDigits = normalizedPhone.replace(/[^\d+]/g, "");
  if (!/^(\+98|0098|0)?9\d{9}$|^0\d{2,3}\d{7,8}$/.test(phoneDigits)) {
    return NextResponse.json(
      { ok: false, error: "شماره تماس واردشده معتبر نیست." },
      { status: 400 },
    );
  }

  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "سرویس پیام هنوز به Supabase متصل نشده است. لطفاً مستقیم با ما تماس بگیرید.",
      },
      { status: 503 },
    );
  }

  const { error } = await supabase.from("inquiries").insert({
    name: payload.name,
    phone: payload.phone,
    company: payload.company || null,
    service: payload.service || null,
    billboard_code: payload.billboardCode || null,
    message: payload.message || null,
  });

  if (error) {
    console.error("Failed to insert inquiry:", error);
    return NextResponse.json(
      { ok: false, error: "ثبت درخواست انجام نشد. لطفاً دوباره تلاش کنید." },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true }, { status: 201 });
}
