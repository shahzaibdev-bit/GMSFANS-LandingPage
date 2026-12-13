import { Hero } from "@/components/sections/Hero";
import { Process } from "@/components/sections/Process";
import { Featured } from "@/components/sections/Featured";

export default function Home() {
  return (
    <>
      <Hero />
      <Process />
      <Featured />
      <section data-theme="pearl" className="h-[100vh] text-ink page-x pt-40">
        <p className="display text-[8vw]">Next section</p>
      </section>
    </>
  );
}
