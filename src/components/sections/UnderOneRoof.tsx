import { Garland } from "@/components/illustrations/Garland";
import { ServiceArt } from "@/components/illustrations/ServiceArt";
import { Badge } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import { Photo } from "@/components/ui/Photo";
import { PhotoButton } from "@/components/ui/PhotoButton";
import { services, type Service } from "@/content/services";
import { cn } from "@/lib/cn";
import { venueWhatsappTopicHref } from "@/lib/contact";

function AskLink({ service }: { service: Service }) {
  return (
    <a
      href={venueWhatsappTopicHref(service.askAbout)}
      target="_blank"
      rel="noopener noreferrer"
      data-service={service.id}
      className="link-underline mt-5 inline-flex w-fit items-center gap-2 py-1 font-medium text-navy-900"
    >
      <Icon name="chat" size={17} />
      {service.askLabel}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

/** One service: a photo, or for the park (no photo yet) its illustration. */
function ServiceCard({ service, index, feature }: { service: Service; index: number; feature: boolean }) {
  return (
    <article
      aria-labelledby={`service-${service.id}`}
      className={cn("flex flex-col rounded-[14px] bg-surface p-2.5", feature && "lg:col-span-2 lg:flex-row lg:gap-2")}
      data-reveal
      style={{ "--reveal-delay": `${(index % 3) * 90}ms` } as React.CSSProperties}
    >
      <div className={cn(feature && "lg:w-[58%] lg:shrink-0")}>
        {service.photo ? (
          <PhotoButton
            index={service.photo.gallery}
            className={cn("aspect-[4/3] rounded-[10px] bg-surface-2", feature && "lg:aspect-auto lg:h-full lg:min-h-[24rem]")}
          >
            <Photo
              photo={service.photo}
              focus={service.photo.focus}
              sizes={feature ? "(min-width: 1024px) 44vw, (min-width: 640px) 50vw, 94vw" : "(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 94vw"}
            />
          </PhotoButton>
        ) : (
          <div className="flex aspect-[4/3] items-center justify-center rounded-[10px] bg-[#e7f1df] p-8">
            <ServiceArt kind={service.art} className="h-full w-auto max-w-full" />
          </div>
        )}
      </div>
      <div className={cn("flex flex-1 flex-col px-3 pb-4 pt-5", feature && "lg:justify-between lg:px-6 lg:py-6")}>
        {feature ? <ServiceArt kind={service.art} className="mb-6 hidden w-44 lg:block" /> : null}
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.08em] text-green-600">{service.name}</p>
          <h3 id={`service-${service.id}`} className={cn("mt-2 text-title text-ink", feature && "lg:text-[1.75rem] lg:leading-tight")}>
            {service.title}
          </h3>
          <p className="mt-3 text-ink-2">{service.text}</p>
          <AskLink service={service} />
        </div>
      </div>
    </article>
  );
}

/**
 * "Under one roof": the five parts of Metro named in its own bio. An
 * illustrated index introduces them at a size the drawings can be read; each
 * card then shows the client's photograph. The children's park has no
 * photograph yet, so its card is its illustration.
 */
export function UnderOneRoof() {
  return (
    <section id="under-one-roof" aria-labelledby="roof-title" className="pb-20 pt-6 sm:pb-24 lg:pb-32">
      <Garland className="opacity-90" />
      <div className="container-page pt-14 sm:pt-20">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end" data-reveal>
          <div className="lg:col-span-7">
            <Badge>Under one roof</Badge>
            <h2 id="roof-title" className="mt-6 max-w-[20ch] text-display text-ink">
              Hall, kitchen, rooms, coffee and a park, on one site.
            </h2>
          </div>
          <p className="max-w-md text-lead text-ink-2 lg:col-span-5">
            Your guests can eat, rest and stay without leaving Metro, and the children have somewhere to play.
          </p>
        </div>

        <ul className="mt-10 grid grid-cols-5 gap-2 sm:gap-4 lg:mt-14" aria-label="At Metro" data-reveal>
          {services.map((s) => (
            <li key={s.id}>
              <a href={`#service-${s.id}`} className="group flex flex-col items-center gap-2 rounded-[12px] py-2 text-center">
                <span className="flex aspect-[5/4] w-full items-center justify-center rounded-[12px] bg-cream-100 p-2 transition-colors duration-150 group-hover:bg-[#f3e3b5] sm:p-4">
                  <ServiceArt kind={s.art} className="h-full w-full" />
                </span>
                <span className="text-[0.8125rem] font-medium leading-tight text-ink sm:text-[0.9375rem]">{s.name}</span>
              </a>
            </li>
          ))}
        </ul>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:mt-10 lg:grid-cols-3 lg:gap-5">
          {services.map((s, i) => (
            <ServiceCard key={s.id} service={s} index={i} feature={i === 0} />
          ))}
        </div>
      </div>
    </section>
  );
}
