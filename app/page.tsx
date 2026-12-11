import { Hero } from "@/components/sections/Hero";

export default function Home() {
  return (
    <>
      <Hero />
      <section data-theme="pearl" className="h-[150vh] text-ink page-x pt-40">
        <p className="display text-[8vw]">Next section</p>
      </section>
    </>
  );
}
