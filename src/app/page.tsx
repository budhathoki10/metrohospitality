import { Celebrate } from "@/components/home/Celebrate";
import { Closing } from "@/components/home/Closing";
import { Discover } from "@/components/home/Discover";
import { Hero } from "@/components/home/Hero";
import { Lookbook } from "@/components/home/Lookbook";
import { People } from "@/components/home/People";
import { StayDine } from "@/components/home/StayDine";
import { Story } from "@/components/home/Story";

/**
 * Home: eight chapters, from arrival to a phone call.
 *   Welcome (hero) · A place to come together · Discover Metro (3D) ·
 *   Celebrate · Stay & dine · People · Gallery · Visit
 */
export default function HomePage() {
  return (
    <>
      <Hero />
      <Story />
      <Discover />
      <Celebrate />
      <StayDine />
      <People />
      <Lookbook />
      <Closing />
    </>
  );
}
