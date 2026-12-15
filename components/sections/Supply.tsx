import { Action, More, Reveal } from "../ui/Actions";
import { COMPANY } from "@/lib/site";
export function Supply() {
  return (
    <section className="wrap supply">
      <Reveal>
        <p className="eyebrow">Direct from GMS Industries</p>
        <h2>
          Request a <em>quote.</em>
        </h2>
      </Reveal>
      <Reveal className="quoteIntro">
        <p>
          Send us your model, quantity and delivery city. Our Gujranwala team can confirm the finish, current
          pricing and dispatch time.
        </p>
        <div className="row">
          <Action href="/contact?role=supply" black>
            Supply enquiry
          </Action>
          <More href={COMPANY.mobileLink}>{COMPANY.mobile}</More>
        </div>
      </Reveal>
    </section>
  );
}
