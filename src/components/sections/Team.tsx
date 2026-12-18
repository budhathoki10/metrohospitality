import { Photo } from "@/components/ui/Photo";
import { PhotoButton } from "@/components/ui/PhotoButton";
import { galleryIndex, photos } from "@/content/photos";

/**
 * "Namaste": the people behind the venue. Explains, in the team's voice,
 * why every call to action is a conversation rather than a booking form.
 */
export function Team() {
  return (
    <section aria-labelledby="team-title" className="container-page py-20 sm:py-24 lg:py-32">
      <div className="grid items-center gap-10 rounded-[20px] bg-cream-100 p-3 sm:p-4 lg:grid-cols-12 lg:gap-12 lg:p-5">
        <div className="lg:col-span-5" data-reveal>
          <PhotoButton index={galleryIndex.teamNamaste} className="arch aspect-square bg-surface-2">
            <Photo photo={photos.teamNamaste} focus="50% 40%" sizes="(min-width: 1024px) 38vw, 94vw" />
          </PhotoButton>
        </div>
        <div className="px-3 pb-8 lg:col-span-6 lg:px-0 lg:pb-0" data-reveal>
          <p lang="ne" className="font-deva text-[2.75rem] font-semibold leading-tight text-vermilion-600 sm:text-[3.5rem]">
            नमस्ते
          </p>
          <h2 id="team-title" className="mt-4 max-w-[20ch] text-display text-ink">
            Talk to the team at reception.
          </h2>
          <p className="mt-5 max-w-lg text-lead text-ink-2">
            Tell them the occasion, the number of guests and your budget. They will tell you what is possible, and
            when you can come and see the hall.
          </p>
        </div>
      </div>
    </section>
  );
}
