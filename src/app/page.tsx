import { Hero } from "@/components/sections/Hero";
import { Occasions } from "@/components/sections/Occasions";
import { VenueWalk } from "@/components/sections/VenueWalk";
import { Visit } from "@/components/sections/Visit";

/**
 * Home: arrive (hero), walk through the venue from day into night, see what
 * it hosts, then one place to get in touch.
 */
export default function HomePage() {
  return (
    <>
      <Hero />
      <VenueWalk />
      <Occasions />
      <Visit />
    </>
  );
}
