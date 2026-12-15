"use client";
import StatusMark from "../bits/StatusMark";
import { useState } from "react";
import { COMPANY } from "@/lib/site";
import { More } from "../ui/Actions";
import { ArrowUpRight } from "lucide-react";
export function Contact({ supply, message, connected }: { supply: boolean; message: string; connected: boolean }) {
  const [status, set] = useState(""),
    [draft, save] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const obj = Object.fromEntries(new FormData(form)) as Record<string, string>;
    if (obj.name.trim().length < 2) {
      set("Enter your full name.");
      return;
    }
    if (!connected) {
      save(
        [
          obj.role === "supply" ? "Supply enquiry" : "Customer enquiry",
          obj.name,
          obj.phone,
          obj.city,
          obj.message,
        ].join("\n"),
      );
      set("Your draft is ready. Nothing has been sent.");
      return;
    }
    set("Sending…");
    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(obj),
      });
      if (!res.ok) throw Error();
      set("Thank you. Your enquiry has been sent.");
      form.reset();
    } catch {
      set("Unable to send. Please check your details and try again.");
    }
  }
  return (
    <section className="wrap pad split contact">
      <div className="copy">
        <span className="eyebrow">Contact GMS</span>
        <h1>
          {supply ? "Supply" : "Get in"} <em>{supply ? "enquiries." : "touch."}</em>
        </h1>
        <p>
          For product questions, call our Gujranwala office. For a supply quote, include the model or catalogue
          page, quantity, city and preferred delivery date.
        </p>
        <address>
          {COMPANY.legal}
          <br />
          {COMPANY.address.join(", ")}
          <br />
          <a href={COMPANY.mobileLink}>{COMPANY.mobile}</a> · <a href={COMPANY.phoneLink}>{COMPANY.phone}</a>
        </address>
        <More href={"https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(COMPANY.mapQuery)}>
          View area on Maps
        </More>
      </div>
      <form
        onSubmit={submit}
        onChange={() => {
          save("");
          set("");
        }}
      >
        <label>
          Enquiry type
          <select name="role" defaultValue={supply ? "supply" : "customer"}>
            <option value="customer">Product information</option>
            <option value="supply">Supply and bulk orders</option>
          </select>
        </label>
        <label>
          Full name
          <input name="name" autoComplete="name" minLength={2} maxLength={120} required />
        </label>
        <label>
          Phone or WhatsApp
          <input
            name="phone"
            type="tel"
            autoComplete="tel"
            pattern="[+0-9][0-9 \-]{6,39}"
            title="Use at least seven characters, with digits, spaces or hyphens."
            required
          />
        </label>
        <label>
          City
          <input name="city" autoComplete="address-level2" maxLength={100} required />
        </label>
        <label>
          Message
          <textarea name="message" defaultValue={message} rows={3} maxLength={2000} />
        </label>
        {!connected && (
          <p>Prepare a message to copy and share with GMS. This form saves a draft on this page only.</p>
        )}
        <button className="btn filled" disabled={status === "Sending…"}>
          {connected ? "Send Enquiry" : "Prepare Enquiry"}
          <ArrowUpRight size={18} />
        </button>
        <p className="enquiryState" role="status">
          {status && (
            <StatusMark
              status={status === "Sending…" ? "running" : draft || status.startsWith("Thank") ? "done" : "failed"}
              doneColor="#19181A"
              errorColor="#CB162B"
            />
          )}
          {status}
        </p>
        {draft && (
          <>
            <textarea readOnly aria-label="Enquiry draft" rows={6} value={draft} />
            <button
              type="button"
              className="more"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(draft);
                  set("Copied to clipboard.");
                } catch {
                  set("Select the draft above and copy it manually.");
                }
              }}
            >
              Copy enquiry
            </button>
          </>
        )}
      </form>
    </section>
  );
}
