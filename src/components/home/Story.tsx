import { offerings } from "@/content/home";
import { photos } from "@/content/photos";
import { Eyebrow, Lines } from "@/components/ui/Lines";
import { Photo } from "@/components/ui/Photo";
import { PhotoButton } from "@/components/ui/PhotoButton";

/**
 * 02 · Arrival. Ivory and unhurried: the gate to the banquet, dressed for a
 * function, then what the grounds hold. (The roadside sign, which used to
 * lead this chapter, now lives with the address in the Visit chapter, where
 * it helps people find the place.)
 */
export function Story() {
  return (
    <section id="story" aria-labelledby="story-title" className="relative overflow-hidden bg-ivory py-20 sm:py-24 lg:py-28">
      <div className="container-page grid items-center gap-12 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-6 lg:pr-8">
          <Eyebrow>Welcome</Eyebrow>
          <Lines id="story-title" className="mt-5 max-w-[14ch] text-display text-ink" lines={["A place to come together."]} />
          <p className="mt-7 max-w-[32rem] text-lead text-ink-2" data-rise>
            Everything a celebration needs sits on one site: the hall and its lawn, rooms for family travelling in, a lounge, a
            coffee counter and a park for the children.
          </p>
        </div>

        <div className="lg:col-span-5 lg:col-start-8">
          <PhotoButton id="banquetThroughGate" className="frame mx-auto aspect-[4/5] max-w-[28rem] lg:max-w-none">
            <div data-unveil className="absolute inset-0">
              <Photo photo={photos.banquetThroughGate} sizes="(min-width: 1024px) 38vw, 90vw" decorative />
            </div>
          </PhotoButton>
        </div>
      </div>

      {/* What the grounds hold, one line each (as listed on the sign by the road). */}
      <div className="container-page mt-16 sm:mt-20">
        <ul className="divide-y divide-line border-y border-line">
          {offerings.map((item, i) => (
            <li
              key={item.name}
              className="grid gap-1.5 py-5 sm:grid-cols-12 sm:items-baseline sm:gap-8"
              data-rise
              style={{ ["--delay" as string]: `${i * 50}ms` }}
            >
              <span className="font-serif text-h3 text-ink sm:col-span-4">{item.name}</span>
              <span className="text-body text-ink-2 sm:col-span-7 sm:col-start-6">{item.text}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
