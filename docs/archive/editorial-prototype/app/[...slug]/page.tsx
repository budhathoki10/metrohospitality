import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  editorialRoutes,
  experiences,
  occasions,
  type EditorialItem,
} from "@/content/editorial";
import { photos } from "@/content/photos";
import { Media } from "@/components/editorial/Media";
import { Architecture } from "@/components/editorial/Architecture";
import { Walkthrough } from "@/components/editorial/Walkthrough";
import { Explorer } from "@/components/editorial/Explorer";
import { EditorialGallery } from "@/components/editorial/Gallery";
import { Invitation } from "@/components/editorial/Invitation";
import { venueWhatsappHref } from "@/lib/contact";

const summaries: Record<
  string,
  { title: string; heading: string; text: string }
> = {
  about: {
    title: "Our Story",
    heading: "A place for the people who matter.",
    text: "In Doghare, Tulsipur, Metro brings five hospitality experiences together: a banquet hall, restaurant, residency, coffee shop and children’s park. A destination for a celebration, a meal, a stay or simply time with family.",
  },
  venue: {
    title: "The Venue",
    heading: "From a first arrival to a lasting memory.",
    text: "Discover the courtyard, decorated entrance, timber-ribbed hall and stage. Then see the spaces for yourself at Metro Hospitality in Tulsipur, Dang.",
  },
  celebrations: {
    title: "Celebrations",
    heading: "Your people. Your occasion. Your story.",
    text: "Explore a setting for weddings, receptions, Nepali ceremonies and gatherings in Tulsipur. Start with your occasion; work through the details with Metro’s team.",
  },
  experiences: {
    title: "Experiences",
    heading: "Five ways to feel at home.",
    text: "A banquet for the occasion. A restaurant for the table. Rooms for the journey. Coffee for the conversation. A park for the little ones.",
  },
  gallery: {
    title: "Gallery",
    heading: "A closer look at Metro.",
    text: "An authentic collection of the courtyard, hall, stage and evening setting. Photographs show previous venue arrangements; current settings can be discussed with the team.",
  },
  privacy: {
    title: "Privacy",
    heading: "A clear, simple visit.",
    text: "This website provides venue information and direct contact links. It has no customer accounts, booking engine or inquiry database.",
  },
};

export function generateStaticParams() {
  return [...editorialRoutes, "/privacy"].map((path) => ({
    slug: path.slice(1).split("/"),
  }));
}
export const dynamicParams = false;

function resolve(
  slug: string[],
):
  | (Partial<EditorialItem> & { title: string; heading: string; text: string })
  | undefined {
  if (slug.length === 1) return summaries[slug[0]!];
  if (slug.length !== 2) return undefined;
  const items =
    slug[0] === "experiences"
      ? experiences.filter((x) => x.slug !== "banquet")
      : slug[0] === "celebrations"
        ? occasions
        : [];
  return items.find((x) => x.slug === slug[1]);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = resolve(slug);
  if (!item) return {};
  const path = `/${slug.join("/")}`;
  return {
    title: item.title,
    description: item.text,
    alternates: { canonical: path },
    openGraph: {
      title: `${item.title} | Metro Hospitality`,
      description: item.text,
      url: path,
    },
    twitter: {
      title: `${item.title} | Metro Hospitality`,
      description: item.text,
    },
  };
}

export default async function EditorialPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const item = resolve(slug);
  if (!item) notFound();
  const key = slug[0];
  const detail = Boolean(item.detail);
  return (
    <>
      <section
        className={`internal-intro editorial-shell ${detail ? "has-photo" : ""}`}
      >
        <div>
          <nav aria-label="Breadcrumb" className="breadcrumb">
            <Link href="/">Metro</Link>
            <span>/</span>
            {detail && (
              <>
                <Link href={`/${key}`}>
                  {key === "experiences" ? "Experiences" : "Celebrations"}
                </Link>
                <span>/</span>
              </>
            )}
            <span aria-current="page">{item.title}</span>
          </nav>
          <p className="eyebrow">{item.title} · Tulsipur, Dang</p>
          <h1>{item.heading}</h1>
          <p className="intro-text">{item.text}</p>
          <div className="text-actions">
            <Link className="editorial-button" href="/contact">
              Arrange a Visit ↗
            </Link>
            {detail && (
              <a
                className="text-link"
                href={venueWhatsappHref(item.title)}
                target="_blank"
                rel="noreferrer"
              >
                Ask the team ↗
              </a>
            )}
          </div>
        </div>
        {detail && (
          <Media photo={item.photo} label={item.requiredPhoto} priority />
        )}
      </section>
      {detail ? (
        <section className="detail-section editorial-shell">
          <div>
            <p className="eyebrow">Make it your own</p>
            <h2>
              A conversation
              <br />
              <em>is a good beginning.</em>
            </h2>
            <p>{item.detail}</p>
          </div>
          <div>
            <h3>Before you speak to us</h3>
            <ol>
              {item.questions?.map((q) => (
                <li key={q}>{q}</li>
              ))}
            </ol>
            <a
              className="text-link"
              href={venueWhatsappHref(item.title)}
              target="_blank"
              rel="noreferrer"
            >
              Start a conversation on WhatsApp ↗
            </a>
          </div>
        </section>
      ) : key === "about" ? (
        <>
          <section className="about-story editorial-shell">
            <Media photo={photos.courtyardWide} priority />
            <div>
              <p className="eyebrow">One address. Many reasons to gather.</p>
              <h2>
                A celebration.
                <br />
                And everything
                <br />
                <em>around it.</em>
              </h2>
              <p>
                A wedding brings families together. A reception brings friends
                back into the room. A meal makes space for a longer
                conversation.
              </p>
              <p>
                Metro’s spaces bring those parts of a visit into one
                destination. See the hall, ask about dining, explore
                accommodation for travelling guests and discuss what your family
                needs.
              </p>
              <Link className="text-link" href="/experiences">
                Meet the five experiences ↗
              </Link>
            </div>
          </section>
          <section className="story-values editorial-shell">
            <h2>
              Get to know the place,
              <br />
              <em>then make your plans.</em>
            </h2>
            <p>
              The best way to understand Metro is to visit. Walk the courtyard
              and hall, see the stage, and talk through the practical details
              with the people who will help arrange your occasion.
            </p>
            <Link className="text-link" href="/venue">
              Walk through the venue ↗
            </Link>
          </section>
        </>
      ) : key === "venue" ? (
        <>
          <Architecture />
          <Walkthrough />
          <section className="venue-facts editorial-shell">
            <h2>The details to discuss.</h2>
            <dl>
              <div>
                <dt>The main hall</dt>
                <dd>
                  One hall with flexible arrangements. Confirm capacity for your
                  chosen layout.
                </dd>
              </div>
              <div>
                <dt>Your timing</dt>
                <dd>
                  Morning, evening and whole-day functions are listed. Ask about
                  dates directly.
                </dd>
              </div>
              <div>
                <dt>On the day</dt>
                <dd>
                  Catering, spacious parking and Wi-Fi are listed amenities.
                  Confirm access, equipment and event requirements.
                </dd>
              </div>
            </dl>
          </section>
        </>
      ) : key === "celebrations" || key === "experiences" ? (
        <section
          className={`${key === "experiences" ? "experience-section" : "occasion-section"} internal-explorer`}
        >
          <div className="editorial-shell">
            <h2 className="sr-only">Explore {key}</h2>
            <Explorer
              items={key === "experiences" ? experiences : occasions}
              kind={key}
            />
          </div>
        </section>
      ) : key === "gallery" ? (
        <EditorialGallery full />
      ) : (
        <section className="privacy-copy editorial-shell">
          <h2>Contact links & external services</h2>
          <p>
            Telephone links open your device’s calling application. WhatsApp,
            Facebook, Instagram and Google Maps links take you to third-party
            services governed by their own privacy policies. A prefilled
            WhatsApp message can be edited before you choose to send it.
          </p>
          <h2>Map & measurement</h2>
          <p>
            The map on the contact page connects to Google only when you choose
            to load it. No analytics or advertising service is configured in
            this build. Local conversion events are available for a future
            consent-aware integration; they are not stored or transmitted by the
            website.
          </p>
          <h2>Hosting</h2>
          <p>
            The hosting provider may process standard request information to
            deliver the website. The final host, retention arrangements and
            privacy contact must be confirmed before launch.
          </p>
        </section>
      )}
      {key !== "privacy" && <Invitation />}
    </>
  );
}
