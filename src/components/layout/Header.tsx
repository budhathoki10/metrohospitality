"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { mainNav } from "@/content/navigation";
import { primaryPhone, site } from "@/content/site";
import { useCallSheet } from "@/components/providers/CallSheetProvider";
import { Button } from "@/components/ui/Button";
import { ContactActions } from "@/components/ui/ContactActions";
import { Icon } from "@/components/ui/Icon";
import { Logo } from "@/components/ui/Logo";
import { cn } from "@/lib/cn";
import { telHref } from "@/lib/contact";

/** Tracks which home-page chapter is in view, for the nav's active indicator. */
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
      { rootMargin: "-40% 0px -55% 0px", threshold: [0, 0.25, 0.5] },
    );
    sections.forEach((s) => io.observe(s));
    const onScroll = () => {
      if (window.scrollY < window.innerHeight * 0.6) setActive(null);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [enabled]);
  return enabled ? active : null;
}

/** Long enough for the smooth glide to an anchor (Lenis uses 1.2s). */
const ANCHOR_HOLD_MS = 1600;

/**
 * Scroll state for the header: `hidden` while reading downwards; any upward
 * scroll brings it back. Never hides near the top, while the header holds
 * keyboard focus, or while a dialog is open. Movements under 6px are ignored
 * so a trembling trackpad cannot make it flicker.
 */
function useHeaderHidden(headerRef: React.RefObject<HTMLElement | null>) {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    let lastY = window.scrollY;
    let frame = 0;
    // After an in-page link, stay shown while the page travels there: the anchor offset
    // (scroll-padding-top) assumes the header is in place, so hiding it would leave a strip.
    let holdUntil = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const header = headerRef.current;
      if (header) {
        const scrolled = y > 8 ? "true" : "false";
        if (header.dataset.scrolled !== scrolled) header.dataset.scrolled = scrolled;
      }
      if (performance.now() < holdUntil) {
        setHidden(false);
        lastY = y;
        return;
      }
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
    const onAnchorClick = (e: MouseEvent) => {
      if ((e.target as Element | null)?.closest?.("a[href*='#']")) holdUntil = performance.now() + ANCHOR_HOLD_MS;
    };
    const onHashChange = () => (holdUntil = performance.now() + ANCHOR_HOLD_MS);
    document.addEventListener("click", onAnchorClick, { capture: true });
    window.addEventListener("hashchange", onHashChange);
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    const header = headerRef.current;
    header?.addEventListener("focusin", onFocusIn);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      header?.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("click", onAnchorClick, { capture: true });
      window.removeEventListener("hashchange", onHashChange);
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
  const hidden = useHeaderHidden(headerRef);
  const [menuOpen, setMenuOpen] = useState(false);
  const { openCallSheet } = useCallSheet();

  // Lets pinned elements follow the header.
  useEffect(() => {
    document.documentElement.dataset.header = hidden ? "hidden" : "shown";
  }, [hidden]);

  const closeMenu = () => menuRef.current?.close();

  const isCurrent = (item: (typeof mainNav)[number]) =>
    item.sectionId ? isHome && activeSection === item.sectionId : pathname === item.href;

  return (
    <>
      <header
        ref={headerRef}
        className={cn(
          // Solid ivory: no backdrop blur (it re-rasterises behind the bar on every scroll frame).
          "fixed inset-x-0 top-0 z-40 border-b border-line/70 bg-ivory text-ink",
          "transition-[transform,box-shadow,border-color] duration-300 ease-[var(--ease-out-soft)] motion-reduce:transition-none",
          "data-[scrolled=true]:border-line data-[scrolled=true]:shadow-[0_8px_24px_-16px_rgb(23_31_28/0.35)]",
          hidden && "-translate-y-full",
        )}
      >
        <a
          href="#main"
          className="absolute left-4 top-2 z-50 -translate-y-20 rounded-[2px] bg-charcoal px-4 py-2 font-semibold text-ivory focus-visible:translate-y-0"
        >
          Skip to content
        </a>

        <div className="container-page flex h-[4.25rem] items-center justify-between gap-6 lg:grid lg:h-[4.75rem] lg:grid-cols-[1fr_auto_1fr]">
          <Logo preload />

          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-1 xl:gap-3">
              {/* Contact is the "Plan your event" action on the right, so it is not repeated here. */}
              {mainNav.filter((item) => item.sectionId).map((item) => {
                const current = isCurrent(item);
                return (
                  <li key={item.href} className="group/nav">
                    <Link
                      href={item.href}
                      aria-current={current ? (item.sectionId ? "location" : "page") : undefined}
                      className={cn(
                        "relative inline-flex h-11 items-center px-3 text-[0.9375rem] font-medium tracking-[0.01em] transition-colors duration-200",
                        current ? "text-ink" : "text-ink-2 hover:text-ink",
                      )}
                    >
                      {item.label}
                      <span
                        aria-hidden="true"
                        className={cn(
                          "absolute inset-x-3 bottom-2 h-px origin-center bg-gold transition-transform duration-300 ease-[var(--ease-out-soft)]",
                          current ? "scale-x-100" : "scale-x-0 group-hover/nav:scale-x-100",
                        )}
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="hidden items-center justify-end gap-2 lg:flex">
            <Button
              href={telHref(primaryPhone.digits)}
              variant="ghost"
              icon="phone"
              onClick={(e: React.MouseEvent<HTMLAnchorElement>) => {
                e.preventDefault();
                openCallSheet();
              }}
              aria-haspopup="dialog"
            >
              Call
            </Button>
            <Button
              href="/contact"
              variant="primary"
              aria-current={pathname === "/contact" ? "page" : undefined}
            >
              Plan your event
            </Button>
          </div>

          <button
            type="button"
            onClick={() => {
              menuRef.current?.showModal();
              setMenuOpen(true);
            }}
            aria-haspopup="dialog"
            aria-expanded={menuOpen}
            aria-controls="site-menu"
            className={cn(
              "-mr-2 inline-flex h-11 items-center gap-2.5 rounded-[2px] px-3 text-[0.9375rem] font-semibold transition-colors lg:hidden",
              "text-ink hover:bg-charcoal/5",
            )}
          >
            <Icon name="menu" size={20} />
            Menu
          </button>
        </div>

        <dialog
          ref={menuRef}
          id="site-menu"
          aria-label="Menu"
          onClose={() => setMenuOpen(false)}
          className="on-dark m-0 h-dvh max-h-none w-screen max-w-none bg-charcoal p-0 text-ivory lg:hidden"
        >
          <div className="flex min-h-full flex-col">
            <div className="container-page flex h-[4.25rem] items-center justify-between border-b border-ivory/10">
              <Logo onDark />
              <button
                type="button"
                onClick={closeMenu}
                className="-mr-2 inline-flex h-11 items-center gap-2.5 rounded-[2px] px-3 text-[0.9375rem] font-semibold text-ivory transition-colors hover:bg-ivory/10"
                autoFocus
              >
                <Icon name="close" size={20} />
                Close
              </button>
            </div>

            <nav aria-label="Menu" className="container-page flex-1 pt-6">
              <ul>
                {mainNav.map((item) => (
                  <li key={item.href} className="border-b border-ivory/10">
                    <Link
                      href={item.href}
                      onClick={closeMenu}
                      aria-current={!item.sectionId && pathname === item.href ? "page" : undefined}
                      className="group flex min-h-[4.25rem] items-center justify-between gap-4 py-2"
                    >
                      <span className="font-serif text-[2rem] font-medium leading-none">{item.label}</span>
                      <Icon name="arrowRight" size={20} className="text-mist transition-transform group-hover:translate-x-1" />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="container-page pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-8">
              <p className="text-small text-mist">{site.address.oneLine}</p>
              <ContactActions
                className="mt-4 grid grid-cols-1 xs:grid-cols-2"
                size="lg"
                items={[
                  { action: "call", variant: "light", label: "Call" },
                  { action: "whatsapp", variant: "outline-light", label: "WhatsApp" },
                ]}
              />
            </div>
          </div>
        </dialog>
      </header>
      {/* Every page starts below the fixed header, except home, whose 3D opening runs underneath it. */}
      {isHome ? null : <div aria-hidden="true" className="h-[4.25rem] lg:h-[4.75rem]" />}
    </>
  );
}
