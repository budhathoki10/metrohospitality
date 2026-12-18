import type { Metadata } from "next";
import { Button } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Lines";
import { Photo } from "@/components/ui/Photo";
import { photos } from "@/content/photos";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <section aria-labelledby="nf-title" className="bg-ivory py-20 sm:py-28">
      <div className="container-page grid items-center gap-12 lg:grid-cols-12 lg:gap-8">
        <div className="order-2 lg:order-1 lg:col-span-6">
          <Eyebrow>Error 404</Eyebrow>
          <h1 id="nf-title" className="mt-7 text-display text-ink">
            This path doesn&apos;t lead <em className="italic text-gold-ink">to the stage.</em>
          </h1>
          <p className="mt-7 max-w-md text-lead text-ink-2">
            The page you were looking for isn&apos;t here. It may have moved, or the link may be mistyped.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Button href="/" size="lg">
              Back to home
            </Button>
            <Button href="/contact" variant="outline" size="lg">
              Contact the venue
            </Button>
          </div>
        </div>
        <div className="order-1 lg:order-2 lg:col-span-4 lg:col-start-9">
          <div className="frame relative mx-auto aspect-[3/4] w-2/3 max-w-xs rounded-t-full lg:w-full">
            <Photo photo={photos.hallAisle} sizes="(min-width: 1024px) 320px, 60vw" />
          </div>
        </div>
      </div>
    </section>
  );
}
