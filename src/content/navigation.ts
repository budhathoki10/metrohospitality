export interface NavItem {
  label: string;
  href: string;
  /** Section id on the home page used for the active indicator. */
  sectionId?: string;
}

// In page order.
export const mainNav: NavItem[] = [
  { label: "Discover", href: "/#discover", sectionId: "discover" },
  { label: "Celebrate", href: "/#celebrate", sectionId: "celebrate" },
  { label: "Stay & dine", href: "/#stay-dine", sectionId: "stay-dine" },
  { label: "Gallery", href: "/#gallery", sectionId: "gallery" },
  { label: "Visit", href: "/#visit", sectionId: "visit" },
  { label: "Contact", href: "/contact" },
];
