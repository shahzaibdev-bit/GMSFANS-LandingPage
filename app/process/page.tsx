import { Making, Workshop } from "@/components/sections/Process";
import { Supply } from "@/components/sections/Supply";
import { MotorStudy } from "@/components/sections/Journal";
export const metadata = { title: "Manufacturing" };
export default function Process() {
  return (
    <>
      <Making expanded />
      <Workshop />
      <MotorStudy />
      <Supply />
    </>
  );
}
