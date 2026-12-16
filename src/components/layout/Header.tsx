"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { mainNav } from "@/content/navigation";
import { site } from "@/content/site";
import { useCallSheet } from "@/components/providers/CallSheetProvider";
import { Button } from "@/components/ui/Button";
import { ContactActions } from "@/components/ui/ContactActions";
import { Icon } from "@/components/ui/Icon";
import { Logo } from "@/components/ui/Logo";
import { cn } from "@/lib/cn";

/** Tracks which home-page section is in view, for the nav's active indicator. */
function useActiveSection(enabled: boolean): string | null {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    if (!enabled) return;
    const ids = mainNav.map((n) => n.sectionId).filter((id): id is string => Boolean(id));
    const sections = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => Boolean(el));
    if (!sections.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: [0, 0.25, 0.5] },
    );
    sections.forEach((s) => io.observe(s));
    const onScroll = () => {
      if (window.scrollY < 200) setActive(null);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [enabled]);
  return enabled ? active : null;
}

/**
 * Hide the header while reading downwards, bring it back on any upward scroll
 * (more room for photos on phones). Never hides near the top, while the
 * header holds keyboard focus, or while a dialog is open.
 */
function useHeadroom(headerRef: React.RefObject<HTMLElement | null>): boolean {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    let lastY = window.scrollY;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const delta = y - lastY;
      if (Math.abs(delta) < 6) return;
      const focusInside = headerRef.current?.contains(document.activeElement) ?? false;
      const dialogOpen = Boolean(document.querySelector("dialog[open]"));
      setHidden(delta > 0 && y > 160 && !focusInside && !dialogOpen);
      lastY = y;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onFocusIn = () => setHidden(false);
    window.addEventListener("scroll", onScroll, { passive: true });
    headerRef.current?.addEventListener("focusin", onFocusIn);
    const header = headerRef.current;
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      header?.removeEventListener("focusin", onFocusIn);
    };
  }, [headerRef]);
  return hidden;
}

export function Header() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const activeSection = useActiveSection(isHome);
  const menuRef = useRef<HTMLDialogElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const hidden = useHeadroom(headerRef);
  const { openCallSheet } = useCallSheet();

  // Lets pinned elements (e.g. the venue walk's photo frame) follow the header.
  useEffect(() => {
    document.documentElement.dataset.header = hidden ? "hidden" : "shown";
  }, [hidden]);

  const closeMenu = () => menuRef.current?.close();

  const isCurrent = (item: (typeof mainNav)[number]) =>
    item.sectionId ? isHome && activeSection === item.sectionId : pathname === item.href;

  return (
    <header
      ref={headerRef}
      className={cn(
        "sticky top-0 z-40 border-b border-line bg-white transition-transform duration-300 ease-[var(--ease-out-soft)] motion-reduce:transition-none",
        hidden && "-translate-y-full",
      )}
    >
      <a
        href="#main"
        className="absolute left-4 top-2 z-50 -translate-y-20 rounded-[4px] bg-navy-900 px-4 py-2 font-medium text-white focus-visible:translate-y-0"
      >
        Skip to content
      </a>

      <div className="container-page flex h-16 items-center justify-between gap-6 lg:h-[4.5rem]">
        <Logo preload />

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {mainNav.map((item) => {
              const current = isCurrent(item);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={current ? (item.sectionId ? "location" : "page") : undefined}
                    className={cn(
                      "relative inline-flex h-10 items-center rounded-[4px] px-3 text-[0.9375rem] font-medium transition-colors duration-150",
                      current ? "text-navy-900" : "text-ink-2 hover:bg-canvas hover:text-ink",
                    )}
                  >
                    {item.label}
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute inset-x-3 -bottom-[15px] h-0.5 bg-navy-900 transition-opacity duration-150",
                        current ? "opacity-100" : "opacity-0",
                      )}
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <Button variant="ghost" icon="phone" onClick={openCallSheet} aria-haspopup="dialog">
            Call
          </Button>
          <Button href="/contact" variant="primary">
            Get in touch
          </Button>
        </div>

        <button
          type="button"
          onClick={() => menuRef.current?.showModal()}
          aria-haspopup="dialog"
          className="-mr-2 inline-flex h-11 items-center gap-2 rounded-[4px] px-3 font-medium text-ink transition-colors hover:bg-canvas lg:hidden"
        >
          <Icon name="menu" size={20} />
          Menu
        </button>
      </div>

      <dialog
        ref={menuRef}
        aria-label="Menu"
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-white p-0 text-ink lg:hidden"
      >
        <div className="flex min-h-full flex-col">
          <div className="container-page flex h-16 items-center justify-between border-b border-line">
            <Logo />
            <button
              type="button"
              onClick={closeMenu}
              className="-mr-2 inline-flex h-11 items-center gap-2 rounded-[4px] px-3 font-medium text-ink transition-colors hover:bg-canvas"
              autoFocus
            >
              <Icon name="close" size={20} />
              Close
            </button>
          </div>

          <nav aria-label="Menu" className="container-page flex-1 pt-4">
            <ul>
              {mainNav.map((item) => (
                <li key={item.href} className="border-b border-line">
                  <Link
                    href={item.href}
                    onClick={closeMenu}
                    aria-current={!item.sectionId && pathname === item.href ? "page" : undefined}
                    className="flex min-h-16 items-center justify-between text-2xl font-semibold tracking-[-0.02em] text-ink"
                  >
                    {item.label}
                    <Icon name="arrowRight" size={20} className="text-ink-3" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="container-page pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-8">
            <p className="text-sm text-ink-3">{site.address.oneLine}</p>
            <ContactActions
              className="mt-4 grid grid-cols-1 xs:grid-cols-2"
              size="lg"
              items={[
                { action: "call", variant: "primary", label: "Call" },
                { action: "whatsapp", variant: "outline", label: "WhatsApp" },
              ]}
            />
          </div>
        </div>
      </dialog>
    </header>
  );
}
