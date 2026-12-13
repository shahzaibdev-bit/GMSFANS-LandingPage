import { Hero } from "@/components/sections/Hero";
import { Process } from "@/components/sections/Process";
import { Numbers } from "@/components/sections/Numbers";
import { Featured } from "@/components/sections/Featured";
import { Families } from "@/components/sections/Families";

export default function Home() {
  return (
    <>
      <Hero />
      <Process />
      <Numbers />
      <Featured />
      <Families />
    </>
  );
}
