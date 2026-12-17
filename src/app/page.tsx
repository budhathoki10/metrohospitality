import { Hero } from "@/components/sections/Hero";
import { Occasions } from "@/components/sections/Occasions";
import { Team } from "@/components/sections/Team";
import { UnderOneRoof } from "@/components/sections/UnderOneRoof";
import { VenueWalk } from "@/components/sections/VenueWalk";
import { Visit } from "@/components/sections/Visit";

/**
 * Home: fly over the grounds (3D hero), then straight to the occasions,
 * where one tap asks about yours on WhatsApp. After that: everything under
 * one roof, a photo walk from day into night, the team, and how to visit.
 */
export default function HomePage() {
  return (
    <>
      <Hero />
      <Occasions />
      <UnderOneRoof />
      <VenueWalk />
      <Team />
      <Visit />
    </>
  );
}
