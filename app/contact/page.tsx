import { Contact } from "@/components/sections/Contact";
import { productBySlug } from "@/lib/products";
export const metadata = { title: "Contact GMS Industries" };
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ role?: string; model?: string }>;
}) {
  const { role, model } = await searchParams;
  const p = productBySlug(model ?? "");
  const message = p
    ? "I’m interested in the " + p.name + " (" + p.finish + "). Please confirm pricing and availability."
    : "";
  return (
    <Contact
      key={message + role}
      supply={role === "supply"}
      message={message}
      connected={!!process.env.GMS_ENQUIRY_URL}
    />
  );
}
