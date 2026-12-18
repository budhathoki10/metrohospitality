"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { EditorialItem } from "@/content/editorial";
import { Media } from "./Media";
import { venueWhatsappHref } from "@/lib/contact";

/** All panels are server-rendered; CSS enhances the native anchor index after hydration. */
export function Explorer({
  items,
  kind,
}: {
  items: EditorialItem[];
  kind: "experiences" | "celebrations";
}) {
  const [active, setActive] = useState(0);
  const [enhanced, setEnhanced] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setEnhanced(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  const base = kind === "experiences" ? "experience" : "occasion";
  return (
    <div className="explorer" data-enhanced={enhanced}>
      <nav className="explorer-index" aria-label={`${kind} index`}>
        {items.map((item, i) => (
          <a
            key={item.slug}
            href={`#${base}-${item.slug}`}
            aria-current={i === active ? "true" : undefined}
            onClick={(e) => {
              e.preventDefault();
              setActive(i);
            }}
            onFocus={() => setActive(i)}
          >
            <small>{String(i + 1).padStart(2, "0")}</small>
            <span>{item.title}</span>
            <span aria-hidden="true">↗</span>
          </a>
        ))}
      </nav>
      <div className="explorer-panels">
        {items.map((item, i) => (
          <article
            className="explorer-panel"
            id={`${base}-${item.slug}`}
            key={item.slug}
            data-selected={i === active}
            aria-hidden={enhanced && i !== active ? true : undefined}
            inert={enhanced && i !== active}
          >
            <Media photo={item.photo} label={item.requiredPhoto} />
            <div className="explorer-copy">
              <h3>{item.heading}</h3>
              <p>{item.text}</p>
              <div className="text-actions">
                <Link
                  className="text-link"
                  href={
                    item.slug === "banquet" ? "/venue" : `/${kind}/${item.slug}`
                  }
                >
                  Explore {item.title.replace(/^The /, "").toLowerCase()}{" "}
                  <span aria-hidden="true">↗</span>
                </Link>
                {kind === "celebrations" && (
                  <a
                    className="text-link"
                    href={venueWhatsappHref(item.title)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Ask about your occasion ↗
                  </a>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
