import Image from "next/image";
import Link from "next/link";
import logo from "@/assets/brand/logo.png";
import { cn } from "@/lib/cn";

/**
 * The official Metro Hospitality logo, unaltered. Its navy and green need a
 * light ground. On ivory (the header) it sits directly on the page; on
 * charcoal (footer, mobile menu) pass `onDark` and it sits on an ivory plaque.
 */
export function Logo({ className, preload = false, onDark = false }: { className?: string; preload?: boolean; onDark?: boolean }) {
  return (
    <Link
      href="/"
      className={cn("inline-flex min-h-11 shrink-0 items-center rounded-[2px]", onDark && "bg-ivory px-2.5 py-1", className)}
    >
      <Image
        src={logo}
        alt="Metro Hospitality, home"
        preload={preload}
        quality={80}
        sizes="(min-width: 1024px) 112px, 96px"
        className="h-9 w-auto lg:h-10"
      />
    </Link>
  );
}
