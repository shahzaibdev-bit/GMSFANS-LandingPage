import { Hero } from "@/components/sections/Hero";
import { Manifesto } from "@/components/sections/Manifesto";
import { Process } from "@/components/sections/Process";
import { Numbers } from "@/components/sections/Numbers";
import { Featured } from "@/components/sections/Featured";
import { Families } from "@/components/sections/Families";
import { WhyGMS } from "@/components/sections/WhyGMS";
import { Marquee } from "@/components/sections/Marquee";
import { DealerSection } from "@/components/sections/DealerSection";
import { Testimonials } from "@/components/sections/Testimonials";
import { Contact } from "@/components/sections/Contact";

export default function Home() {
  return (
    <>
      <Hero />
      <Manifesto />
      <Process />
      <Numbers />
      <Featured />
      <Families />
      <WhyGMS />
      <Marquee />
      <DealerSection />
      <Testimonials />
      <Contact />
    </>
  );
}
