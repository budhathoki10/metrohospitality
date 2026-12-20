import { photos } from "@/content/photos";
import { Eyebrow, Lines } from "@/components/ui/Lines";
import { Photo } from "@/components/ui/Photo";
import { PhotoButton } from "@/components/ui/PhotoButton";

/**
 * 06 · The people behind Metro. The namaste photograph is the largest image
 * on this part of the page: it is the warmest thing Metro has to show.
 * Photographs appear as taken; no names or roles are given because none have
 * been provided.
 */
export function People() {
  return (
    <section id="people" aria-labelledby="people-title" className="bg-paper py-20 sm:py-24 lg:py-28">
      <div className="container-page grid items-center gap-10 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-4">
          <Eyebrow>The people</Eyebrow>
          <Lines id="people-title" className="mt-5 max-w-[14ch] text-display text-ink" lines={["Welcomed with a namaste."]} />
          <p className="mt-7 max-w-[26rem] text-lead text-ink-2" data-rise>
            From the reception desk to the coffee counter, the Metro team is there to greet you, answer the phone and help plan the
            day.
          </p>
        </div>

        <div className="grid grid-cols-12 items-end gap-3 sm:gap-4 lg:col-span-8">
          <PhotoButton id="teamNamaste" className="frame col-span-12 aspect-square sm:col-span-8">
            <div data-unveil className="absolute inset-0">
              <Photo photo={photos.teamNamaste} sizes="(min-width: 1024px) 42vw, (min-width: 640px) 60vw, 92vw" decorative />
            </div>
          </PhotoButton>
          <div className="col-span-12 sm:col-span-4">
            <PhotoButton id="baristas" className="frame aspect-[3/2]">
              <div data-unveil className="absolute inset-0" style={{ ["--delay" as string]: "200ms" }}>
                <Photo photo={photos.baristas} sizes="(min-width: 1024px) 22vw, (min-width: 640px) 30vw, 92vw" decorative />
              </div>
            </PhotoButton>
            <p className="caption mt-3">At reception, and at the coffee counter.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
