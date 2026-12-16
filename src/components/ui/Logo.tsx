import Image from "next/image";
import Link from "next/link";
import logo from "@/assets/brand/logo.png";
import { cn } from "@/lib/cn";

/**
 * The official Metro Hospitality logo (extracted from the venue's Facebook
 * profile picture by scripts/make-logo.mjs). Height drives the size.
 */
export function Logo({ className, preload = false }: { className?: string; preload?: boolean }) {
  return (
    <Link href="/" className={cn("inline-flex min-h-11 shrink-0 items-center", className)}>
      <Image
        src={logo}
        alt="Metro Hospitality, home"
        preload={preload}
        quality={80}
        sizes="(min-width: 1024px) 128px, 110px"
        className="h-11 w-auto lg:h-[3.25rem]"
      />
    </Link>
  );
}
