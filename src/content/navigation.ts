export interface NavItem {
  label: string;
  href: string;
  /** Section id on the home page used for the active indicator. */
  sectionId?: string;
}

export const mainNav: NavItem[] = [
  { label: "The venue", href: "/#venue", sectionId: "venue" },
  { label: "Occasions", href: "/#occasions", sectionId: "occasions" },
  { label: "Visit", href: "/#visit", sectionId: "visit" },
  { label: "Contact", href: "/contact" },
];
