"use client";

import { useId, useRef, useState } from "react";
import { CITIES, COMPANY, PLACEHOLDER } from "@/lib/site";
import { disintegrate } from "@/lib/disintegrate";
import { RevealLines } from "@/components/ui/Reveal";
import { MagneticButton, Arrow } from "@/components/ui/MagneticButton";
import { IconPin, IconWhatsApp } from "@/components/ui/Icons";

type Errors = Partial<Record<"name" | "phone" | "message" | "form", string>>;

/**
 * 11 · Contact. A short enquiry form. On a successful send the form disintegrates into particles
 * that blow off to the right like air, then the thank-you rises in its place. Validation is
 * inline and announced; nothing moves while the visitor is still correcting errors.
 */
export function Contact({
  standalone = false,
  defaultRole = "customer",
  title = ["Let's move", "some air."],
  sectionId = "contact",
}: {
  standalone?: boolean;
  defaultRole?: "customer" | "dealer";
  title?: string[];
  sectionId?: string;
}) {
  const form = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [role, setRole] = useState<"customer" | "dealer">(defaultRole);
  const id = useId();

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (state !== "idle") return;
    const fd = new FormData(e.currentTarget);
    const data = Object.fromEntries(fd.entries()) as Record<string, string>;
    const errs: Errors = {};
    if ((data.name ?? "").trim().length < 2) errs.name = "Please tell us your name.";
    if (!/^[+\d][\d\s-]{6,}$/.test((data.phone ?? "").trim())) errs.phone = "Enter a phone or WhatsApp number.";
    setErrors(errs);
    if (Object.keys(errs).length) {
      const first = Object.keys(errs)[0];
      form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setState("sending");
    try {
      const res = await fetch("/api/enquiry", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(data) });
      const json = await res.json();
      if (!json.ok) {
        setErrors(json.errors ?? { form: "Something went wrong. Please try again." });
        setState("idle");
        return;
      }
    } catch {
      setErrors({ form: "Could not send. Check your connection and try again." });
      setState("idle");
      return;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (form.current && !reduced) await disintegrate(form.current);
    setState("sent");
    requestAnimationFrame(() => document.getElementById(`${id}-thanks`)?.focus());
  };

  const field =
    "peer w-full border-0 border-b border-text/25 bg-transparent px-0 pb-3 pt-7 text-[17px] text-text outline-none transition-colors duration-200 placeholder:text-transparent focus:border-copper-light aria-[invalid=true]:border-[#E39A6B]";
  const label =
    "pointer-events-none absolute left-0 top-7 origin-left text-[17px] text-muted transition-transform duration-300 ease-[var(--ease-expo)] peer-focus:-translate-y-6 peer-focus:scale-[0.78] peer-[:not(:placeholder-shown)]:-translate-y-6 peer-[:not(:placeholder-shown)]:scale-[0.78]";

  const Heading = standalone ? "h1" : "h2";

  return (
    <section data-theme="ink" id={sectionId} aria-labelledby={`${id}-title`} className="page-x py-[var(--space-section)]">
      <div className="grid-12 gap-y-14">
        <div className="col-span-12 lg:col-span-5">
          <p className="label mb-5 text-copper-light">Contact</p>
          <RevealLines as={Heading} lines={title} className="display text-[clamp(44px,6vw,96px)]" />
          <span id={`${id}-title`} className="sr-only">
            Contact GMS Fans
          </span>
          <p className="mt-6 max-w-[22rem] text-[17px] text-text/80">
            Buying for your home, or want to stock GMS in your shop? Leave a number and we will call you back.
          </p>
          <ul className="mt-10 space-y-5 text-[16px]">
            <li className="flex gap-4">
              <IconPin className="mt-0.5 size-6 shrink-0 text-copper-light" />
              <address className="not-italic text-text/80">
                {COMPANY.legal}
                <br />
                {COMPANY.address.join(", ")}
              </address>
            </li>
            <li className="flex items-center gap-4">
              <IconWhatsApp className="size-6 shrink-0 text-copper-light" />
              <span className="placeholder-mark">{PLACEHOLDER.phone}</span>
            </li>
            <li className="flex items-center gap-4 pl-10">
              <span className="placeholder-mark">{PLACEHOLDER.email}</span>
            </li>
          </ul>
        </div>

        <div className="relative col-span-12 lg:col-span-6 lg:col-start-7">
          {state === "sent" ? (
            <div id={`${id}-thanks`} tabIndex={-1} className="thanks flex min-h-[32rem] flex-col justify-center outline-none" role="status">
              <RevealLines as="p" lines={["Thank you.", "We will call you back."]} play className="display text-[clamp(36px,4vw,64px)] leading-[1.02]" />
              <p className="mt-6 max-w-[23.5rem] text-text/75">
                Our team in Gujrat usually replies within one working day. For anything urgent, message us on WhatsApp at{" "}
                <span className="placeholder-mark">{PLACEHOLDER.phone}</span>.
              </p>
            </div>
          ) : (
            <form ref={form} noValidate onSubmit={submit} aria-describedby={errors.form ? `${id}-form-err` : undefined} className="space-y-8">
              <fieldset>
                <legend className="label mb-4 text-[11px] text-muted">I am</legend>
                <div className="flex flex-wrap gap-2">
                  {(["customer", "dealer"] as const).map((r) => (
                    <label key={r} className="relative cursor-pointer">
                      <input type="radio" name="role" value={r} checked={role === r} onChange={() => setRole(r)} className="peer sr-only" />
                      <span
                        data-ink-box
                        className="block whitespace-nowrap rounded-full border border-text/25 px-4 py-2.5 text-[15px] sm:px-5 text-text/80 transition-colors duration-200 peer-checked:border-pearl peer-checked:bg-pearl peer-checked:text-ink peer-focus-visible:ring-2 peer-focus-visible:ring-copper-light"
                      >
                        {r === "customer" ? "Buying for home" : "A dealer / shop"}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="grid gap-8 sm:grid-cols-2">
                <div className="relative">
                  <input id={`${id}-name`} name="name" autoComplete="name" placeholder=" " className={field} aria-invalid={!!errors.name} aria-describedby={errors.name ? `${id}-name-err` : undefined} />
                  <label htmlFor={`${id}-name`} className={label}>
                    Your name
                  </label>
                  {errors.name && (
                    <p id={`${id}-name-err`} className="mt-2 text-[14px] text-copper-light">
                      {errors.name}
                    </p>
                  )}
                </div>
                <div className="relative">
                  <input
                    id={`${id}-phone`}
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder=" "
                    className={field}
                    aria-invalid={!!errors.phone}
                    aria-describedby={errors.phone ? `${id}-phone-err` : undefined}
                  />
                  <label htmlFor={`${id}-phone`} className={label}>
                    Phone / WhatsApp
                  </label>
                  {errors.phone && (
                    <p id={`${id}-phone-err`} className="mt-2 text-[14px] text-copper-light">
                      {errors.phone}
                    </p>
                  )}
                </div>
              </div>

              <div className="relative">
                <label htmlFor={`${id}-city`} className="label mb-1 block text-[11px] text-muted">
                  City
                </label>
                <select id={`${id}-city`} name="city" defaultValue="" className={`${field} appearance-none pt-2`}>
                  <option value="" disabled className="bg-ink">
                    Choose a city
                  </option>
                  {CITIES.map((c) => (
                    <option key={c.id} value={c.name} className="bg-ink">
                      {c.name}
                    </option>
                  ))}
                  <option value="Other" className="bg-ink">
                    Somewhere else
                  </option>
                </select>
                <svg className="pointer-events-none absolute bottom-4 right-1 size-4 text-muted" viewBox="0 0 16 16" aria-hidden>
                  <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" />
                </svg>
              </div>

              <div className="relative">
                <textarea id={`${id}-msg`} name="message" rows={4} placeholder=" " maxLength={2000} className={`${field} resize-none`} />
                <label htmlFor={`${id}-msg`} className={label}>
                  {role === "dealer" ? "Your shop and city" : "Which fan, which room?"}
                </label>
              </div>

              {errors.form && (
                <p id={`${id}-form-err`} role="alert" className="text-[15px] text-copper-light">
                  {errors.form}
                </p>
              )}
              <p className="sr-only" aria-live="assertive">
                {errors.name || errors.phone ? "Please fix the highlighted fields." : ""}
              </p>

              <div className="flex flex-wrap items-center gap-6 pt-2">
                <MagneticButton type="submit" variant="copper" disabled={state === "sending"}>
                  {state === "sending" ? "Sending…" : "Send enquiry"} <Arrow />
                </MagneticButton>
                <p className="text-[13px] text-muted">We only use your number to call you back.</p>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
