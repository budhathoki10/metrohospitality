import { photos } from "@/content/photos";
import { Eyebrow, Lines } from "@/components/ui/Lines";
import { Photo } from "@/components/ui/Photo";
import { PhotoButton } from "@/components/ui/PhotoButton";

/**
 * 06 · The people behind Metro. The namaste photograph stands alone: it is the
 * warmest thing Metro has to show.
 * Photographs appear as taken; no names or roles are given because none have
 * been provided.
 */
export function People() {
  return (
    <section id="people" aria-labelledby="people-title" className="bg-paper py-20 sm:py-24 lg:py-28">
      <div className="container-page grid items-center gap-10 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-5">
          <Eyebrow>The people</Eyebrow>
          <Lines id="people-title" className="mt-5 max-w-[14ch] text-display text-ink" lines={["Welcomed with a namaste."]} />
          <p className="mt-7 max-w-[26rem] text-lead text-ink-2" data-rise>
            From the reception desk to the coffee counter, the Metro team is there to greet you, answer the phone and help plan the
            day.
          </p>
        </div>

        <div className="lg:col-span-7 lg:flex lg:justify-end">
          <PhotoButton id="teamNamaste" className="frame aspect-[4/5] w-full sm:max-w-[30rem] lg:max-w-[32rem]">
            <div data-unveil className="absolute inset-0">
              <Photo photo={photos.teamNamaste} sizes="(min-width: 1024px) 32rem, (min-width: 640px) 30rem, 92vw" decorative />
            </div>
          </PhotoButton>
        </div>
      </div>
    </section>
  );
}
