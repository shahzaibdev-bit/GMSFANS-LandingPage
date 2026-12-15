import { Hero } from "@/components/sections/Hero";
import { Featured } from "@/components/sections/Featured";
import { Guide, Compare } from "@/components/sections/Rooms";
import { Supply } from "@/components/sections/Supply";
import { Story, BrandStrip, RecordStrip, Making } from "@/components/sections/Process";
export default function Home() {
  return (
    <>
      <Hero />
      <Story />
      <Featured />
      <BrandStrip />
      <Making />
      <Guide />
      <RecordStrip />
      <Compare />
      <Supply />
    </>
  );
}
