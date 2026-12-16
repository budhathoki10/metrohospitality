import type { Metadata } from "next";
import Image from "next/image";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { photos } from "@/content/photos";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <section aria-labelledby="nf-title" className="container-page py-16 sm:py-24">
      <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="order-2 lg:order-1 lg:col-span-6">
          <Badge>Error 404</Badge>
          <h1 id="nf-title" className="mt-6 text-hero text-ink">
            This path doesn&apos;t lead <span className="text-ink-3">to the stage.</span>
          </h1>
          <p className="mt-6 max-w-md text-lead text-ink-2">
            The page you were looking for isn&apos;t here. It may have moved, or the link may be mistyped.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Button href="/" size="lg">
              Back to home
            </Button>
            <Button href="/contact" variant="outline" size="lg">
              Contact the venue
            </Button>
          </div>
        </div>
        <div className="order-1 lg:order-2 lg:col-span-4 lg:col-start-9">
          <div className="arch relative mx-auto aspect-[4/5] w-2/3 max-w-xs bg-surface-2 lg:w-full">
            <Image
              src={photos.heroArch.src}
              alt={photos.heroArch.alt}
              fill
              sizes="(min-width: 1024px) 320px, 60vw"
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
