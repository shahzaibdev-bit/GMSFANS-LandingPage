import { NextResponse } from "next/server";

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
    if (!body || typeof body !== "object") throw Error();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }
  const str = (k: string, max: number) =>
    typeof body[k] === "string" ? (body[k] as string).trim().slice(0, max) : "";
  const name = str("name", 120);
  const phone = str("phone", 40);
  const message = str("message", 2001);
  const errors: Record<string, string> = {};
  if (name.length < 2) errors.name = "Please tell us your name.";
  if (!/^[+\d][\d\s-]{6,}$/.test(phone)) errors.phone = "Enter a phone or WhatsApp number.";
  if (message.length > 2000) errors.message = "Keep it under 2000 characters.";
  if (Object.keys(errors).length) return NextResponse.json({ ok: false, errors }, { status: 422 });
  const url = process.env.GMS_ENQUIRY_URL;
  if (!url) return NextResponse.json({ ok: false }, { status: 503 });
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      redirect: "error",
      signal: AbortSignal.timeout(8000),
      body: JSON.stringify({
        name,
        phone,
        message,
        city: str("city", 100),
        role: body.role === "supply" ? "supply" : "customer",
      }),
    });
    if (response.ok) return NextResponse.json({ ok: true });
  } catch {}
  return NextResponse.json({ ok: false }, { status: 502 });
}
