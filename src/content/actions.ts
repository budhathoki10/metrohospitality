import type { IconName } from "@/components/ui/Icon";

/**
 * Every call to action on the site is one of these. The website is an
 * official presence only: there is no online booking. To add booking in a
 * future phase, add a "book" action here (href "/book") and render it with
 * <ContactActions>; no section layouts need to change.
 */
export type ActionKey = "call" | "whatsapp" | "directions" | "contact";

export const actionLabels: Record<ActionKey, { label: string; short: string; icon: IconName }> = {
  call: { label: "Call the venue", short: "Call", icon: "phone" },
  whatsapp: { label: "Message on WhatsApp", short: "WhatsApp", icon: "chat" },
  directions: { label: "Get directions", short: "Directions", icon: "directions" },
  contact: { label: "Get in touch", short: "Contact", icon: "arrowRight" },
};
