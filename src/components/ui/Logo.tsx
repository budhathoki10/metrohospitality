import Image from "next/image";
import Link from "next/link";
import logo from "@/assets/brand/logo.png";
import logoOnDark from "@/assets/brand/logo-on-dark.png";
import { cn } from "@/lib/cn";

/**
 * The Metro Hospitality logo. On ivory (the header) the original sits directly
 * on the page. On charcoal (footer, mobile menu) pass `onDark`: a transparent
 * variant with the navy/black parts recoloured ivory, so no plaque is needed.
 */
export function Logo({ className, preload = false, onDark = false }: { className?: string; preload?: boolean; onDark?: boolean }) {
  return (
    <Link
      href="/"
      className={cn("inline-flex min-h-11 shrink-0 items-center rounded-[2px]", className)}
    >
      <Image
        src={onDark ? logoOnDark : logo}
        alt="Metro Hospitality, home"
        preload={preload}
        quality={80}
        sizes="(min-width: 1024px) 130px, 104px"
        className="h-10 w-auto lg:h-12"
      />
    </Link>
  );
}
