"use client";

import { actionLabels, type ActionKey } from "@/content/actions";
import { directionsHref, telHref, venueWhatsappHref } from "@/lib/contact";
import { primaryPhone } from "@/content/site";
import { useCallSheet } from "@/components/providers/CallSheetProvider";
import { Button, type ButtonSize, type ButtonVariant } from "./Button";
import { cn } from "@/lib/cn";

export interface ActionItem {
  action: ActionKey;
  variant?: ButtonVariant;
  /** Override the default label. */
  label?: string;
  /** Pre-fills the WhatsApp question with an occasion. */
  occasion?: string;
  className?: string;
}

interface ContactActionsProps {
  items: ActionItem[];
  size?: ButtonSize;
  className?: string;
}

/** The single place where contact calls to action are rendered. */
export function ContactActions({ items, size = "lg", className }: ContactActionsProps) {
  return (
    <div className={cn("flex flex-wrap items-center gap-3", className)}>
      {items.map((item) => (
        <ContactAction key={item.action} item={item} size={size} />
      ))}
    </div>
  );
}

export function ContactAction({ item, size = "lg" }: { item: ActionItem; size?: ButtonSize }) {
  const { openCallSheet } = useCallSheet();
  const meta = actionLabels[item.action];
  const label = item.label ?? meta.label;
  const variant = item.variant ?? "primary";

  switch (item.action) {
    case "call":
      return (
        // A real tel: link (reception) that works before or without JavaScript; once hydrated,
        // the click opens the chooser with every number instead.
        <Button
          href={telHref(primaryPhone.digits)}
          variant={variant}
          size={size}
          icon={meta.icon}
          onClick={(e: React.MouseEvent<HTMLAnchorElement>) => {
            e.preventDefault();
            openCallSheet();
          }}
          aria-haspopup="dialog"
          className={item.className}
        >
          {label}
        </Button>
      );
    case "whatsapp":
      return (
        <Button href={venueWhatsappHref(item.occasion)} external variant={variant} size={size} icon={meta.icon} className={item.className}>
          {label}
        </Button>
      );
    case "directions":
      return (
        <Button href={directionsHref()} external variant={variant} size={size} icon={meta.icon} className={item.className}>
          {label}
        </Button>
      );
    case "contact":
      return (
        <Button href="/contact" variant={variant} size={size} icon={meta.icon} iconPosition="end" className={item.className}>
          {label}
        </Button>
      );
  }
}
