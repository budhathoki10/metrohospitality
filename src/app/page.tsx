import { Celebrate } from "@/components/home/Celebrate";
import { Closing } from "@/components/home/Closing";
import { Lookbook } from "@/components/home/Lookbook";
import { Opening } from "@/components/home/Opening";
import { People } from "@/components/home/People";
import { StayDine } from "@/components/home/StayDine";
import { Story } from "@/components/home/Story";

/**
 * Home, from arrival to a phone call:
 *   Opening (3D Metro Durbar) · A place to come together · Celebrate ·
 *   Stay & dine · People · Gallery · Visit
 */
export default function HomePage() {
  return (
    <>
      <Opening />
      <Story />
      <Celebrate />
      <StayDine />
      <People />
      <Lookbook />
      <Closing />
    </>
  );
}
