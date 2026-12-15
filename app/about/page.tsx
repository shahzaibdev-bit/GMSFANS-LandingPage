import { Gallery } from "@/components/sections/Journal";
import { Supply } from "@/components/sections/Supply";
import { Story, RecordStrip, BrandStrip } from "@/components/sections/Process";
import { Action, Reveal } from "@/components/ui/Actions";
export const metadata = { title: "Our company" };
export default function About() {
  return (
    <>
      <Story expanded />
      <BrandStrip />
      {process.env.GMS_FOUNDING_YEAR && (
        <section className="wrap pad split history">
          <div>
            <p className="eyebrow">Our beginnings {process.env.GMS_HISTORY_DRAFT === "1" && " / Draft history"}</p>
            <h2>
              Since <em>{process.env.GMS_FOUNDING_YEAR}.</em>
            </h2>
          </div>
          <div className="copy">
            <p>
              Our first workshop in Gujranwala focused on a single task, winding fan motors. As orders grew, the
              team brought blade fitting, balancing and final assembly to the same workbench.
            </p>
            <p>
              Ceiling fans came first. Floor and wall fans followed for customers who wanted air closer to where
              they worked. Today the range also includes ventilation and laundry equipment.
            </p>
          </div>
        </section>
      )}
      <section className="wrap pad split company">
        <h2>
          One factory.
          <br />
          <em>Everyday needs.</em>
        </h2>
        <Reveal className="copy">
          <p>
            Our ceiling fans span a wide range of finishes. The five-blade GM 1010 pairs a black body with sculpted
            gold brackets. The three-blade Supreme has a much simpler profile, with a small walnut centre on a
            white body.
          </p>
          <p>
            The same catalogue covers the rest of the home. A wall bracket keeps a shop floor clear, an exhaust fan
            draws air out of a utility room, and the GM-1600 washer and GM-1610 dryer handle separate stages of the
            wash.
          </p>
          <Action href="/products">View the collection</Action>
        </Reveal>
      </section>
      <RecordStrip />
      <section className="wrap pad split company">
        <p className="eyebrow">Working with GMS</p>
        <div className="copy">
          <h2>
            Direct <em>supply.</em>
          </h2>
          <p>
            Buying for more than one room or ordering in volume? Send one list with the product names, finishes and
            quantities. For a mixed order, use the page numbers from our catalogue to distinguish similar designs.
          </p>
          <p>
            Our team on G.T. Road in Gujranwala can discuss availability, packing and dispatch with you before you
            confirm an order.
          </p>
        </div>
      </section>
      <Gallery />
      <Supply />
    </>
  );
}
