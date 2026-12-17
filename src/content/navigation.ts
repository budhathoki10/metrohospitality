export interface NavItem {
  label: string;
  href: string;
  /** Section id on the home page used for the active indicator. */
  sectionId?: string;
}

// In page order.
export const mainNav: NavItem[] = [
  { label: "Occasions", href: "/#occasions", sectionId: "occasions" },
  { label: "Stay & dine", href: "/#under-one-roof", sectionId: "under-one-roof" },
  { label: "The venue", href: "/#venue", sectionId: "venue" },
  { label: "Visit", href: "/#visit", sectionId: "visit" },
  { label: "Contact", href: "/contact" },
];
