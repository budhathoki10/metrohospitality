"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useCallSheet } from "@/components/providers/CallSheetProvider";
import { Icon } from "@/components/ui/Icon";
import { primaryPhone } from "@/content/site";
import { directionsHref, telHref, venueWhatsappHref } from "@/lib/contact";
import { cn } from "@/lib/cn";
import { ACTION_BAR_SENTINEL_ID } from "@/lib/constants";

/**
 * Thumb-zone contact bar for phones and tablets. It appears once the page's
 * own primary actions have scrolled away, so it never duplicates them.
 */
export function MobileActionBar() {
  const pathname = usePathname();
  const { openCallSheet } = useCallSheet();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const sentinel = document.getElementById(ACTION_BAR_SENTINEL_ID);
    if (!sentinel) {
      // Pages without their own primary actions (e.g. 404) show the bar straight away.
      const frame = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(frame);
    }
    // A scroll check (not IntersectionObserver): jumps such as "back to top"
    // skip from below the sentinel to above it without an intersection event.
    let frame = 0;
    const update = () => {
      frame = 0;
      setVisible(sentinel.getBoundingClientRect().bottom < 0);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  const item = "flex h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[0.8125rem] font-semibold transition-colors";

  return (
    <div
      inert={!visible}
      className={cn(
        "on-dark fixed inset-x-0 bottom-0 z-30 border-t border-gold/40 bg-charcoal pb-[env(safe-area-inset-bottom)] text-ivory transition-[translate,visibility] duration-300 ease-[var(--ease-out-soft)] lg:hidden",
        visible ? "visible translate-y-0" : "invisible translate-y-full",
      )}
    >
      <nav aria-label="Quick contact" className="mx-auto flex max-w-xl divide-x divide-ivory/10">
        <a
          href={telHref(primaryPhone.digits)}
          onClick={(e) => {
            e.preventDefault();
            openCallSheet();
          }}
          aria-haspopup="dialog"
          className={cn(item, "hover:bg-ivory/[0.06]")}
        >
          <Icon name="phone" size={20} />
          Call
        </a>
        <a href={venueWhatsappHref()} target="_blank" rel="noopener noreferrer" className={cn(item, "hover:bg-ivory/[0.06]")}>
          <Icon name="chat" size={20} />
          WhatsApp
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
        <a href={directionsHref()} target="_blank" rel="noopener noreferrer" className={cn(item, "hover:bg-ivory/[0.06]")}>
          <Icon name="directions" size={20} />
          Directions
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </nav>
    </div>
  );
}
