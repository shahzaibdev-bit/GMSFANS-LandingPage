import { NextResponse } from "next/server";

/**
 * Enquiry endpoint. Validates and acknowledges. TODO(client): forward to the GMS inbox or CRM
 * (e.g. Resend, a Google Sheet, or WhatsApp Business) once [email] / [phone/WhatsApp] exist.
 * Nothing is stored or sent anywhere yet.
 */
export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }
  const str = (k: string, max: number) => (typeof body[k] === "string" ? (body[k] as string).trim().slice(0, max) : "");
  const name = str("name", 120);
  const phone = str("phone", 40);
  const message = str("message", 2000);
  const errors: Record<string, string> = {};
  if (name.length < 2) errors.name = "Please tell us your name.";
  if (!/^[+\d][\d\s-]{6,}$/.test(phone)) errors.phone = "Enter a phone or WhatsApp number.";
  if (message.length > 2000) errors.message = "Keep it under 2000 characters.";
  if (Object.keys(errors).length) return NextResponse.json({ ok: false, errors }, { status: 422 });
  return NextResponse.json({ ok: true });
}
