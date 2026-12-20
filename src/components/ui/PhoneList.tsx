import { leadPhones, otherPhones } from "@/content/site";
import { telHref } from "@/lib/contact";
import { cn } from "@/lib/cn";
import { Icon } from "./Icon";

/**
 * Every phone number, in two tiers: reception and the WhatsApp line lead,
 * the other mobiles follow as a compact secondary group. All are real tel: links.
 */
export function PhoneList({ tone = "light", className }: { tone?: "light" | "dark"; className?: string }) {
  const dark = tone === "dark";
  return (
    <div className={className}>
      <ul className={cn("divide-y border-y", dark ? "divide-ivory/10 border-ivory/10" : "divide-line border-line")}>
        {leadPhones.map((p) => (
          <li key={p.digits}>
            <a
              href={telHref(p.digits)}
              className={cn(
                "group -mx-2 flex min-h-16 items-center justify-between gap-4 rounded-[2px] px-2 py-2.5 transition-colors duration-150",
                dark ? "hover:bg-ivory/[0.05]" : "hover:bg-ivory-2",
              )}
            >
              <span>
                <span className={cn("block text-small", dark ? "text-mist" : "text-ink-3")}>{p.label}</span>
                <span className={cn("block text-[1.1875rem] font-semibold tabular-nums", dark ? "text-ivory" : "text-ink")}>
                  {p.display}
                </span>
              </span>
              <span
                aria-hidden="true"
                className={cn(
                  "inline-flex size-10 items-center justify-center rounded-[2px] transition-colors",
                  dark ? "bg-ivory text-charcoal group-hover:bg-white" : "bg-charcoal text-ivory group-hover:bg-charcoal-3",
                )}
              >
                <Icon name="phone" size={16} />
              </span>
            </a>
          </li>
        ))}
      </ul>
      {otherPhones.length ? (
        <>
          <p className={cn("mt-5 text-small", dark ? "text-mist" : "text-ink-3")}>Alternative mobile lines</p>
          <ul className="mt-1 grid grid-cols-2 gap-x-6">
            {otherPhones.map((p) => (
              <li key={p.digits}>
                <a
                  href={telHref(p.digits)}
                  className={cn(
                    "inline-flex min-h-11 items-center font-medium tabular-nums transition-colors",
                    dark ? "text-ivory/90 hover:text-gold-light" : "text-ink-2 hover:text-ink",
                  )}
                >
                  {p.display}
                </a>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </div>
  );
}
