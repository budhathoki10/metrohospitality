import type { SVGProps } from "react";

const paths = {
  phone: (
    <path d="M5.2 3.5h3l1.5 4.2-2 1.4a12.5 12.5 0 0 0 7.2 7.2l1.4-2 4.2 1.5v3a1.7 1.7 0 0 1-1.8 1.7A17.6 17.6 0 0 1 3.5 5.3 1.7 1.7 0 0 1 5.2 3.5Z" />
  ),
  chat: (
    <>
      <path d="M20.5 11.6a8.4 8.4 0 0 1-12.3 7.5L3.5 20.5l1.4-4.6a8.4 8.4 0 1 1 15.6-4.3Z" />
      <path d="M9 9.3c.2 2.6 2.4 4.9 5.1 5.2l1.1-1.2-1.6-.9-.8.7a4 4 0 0 1-2.3-2.3l.7-.8-.9-1.6Z" fill="currentColor" stroke="none" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </>
  ),
  directions: (
    <>
      <path d="m12 2.8 9.2 9.2-9.2 9.2L2.8 12Z" />
      <path d="M9 14v-2.5a1 1 0 0 1 1-1h4.5" />
      <path d="m13 8.5 2 2-2 2" />
    </>
  ),
  arrowRight: <path d="M5 12h14m-5-5 5 5-5 5" />,
  arrowUpRight: <path d="M7 17 17 7m-8 0h8v8" />,
  chevronLeft: <path d="m15 5-7 7 7 7" />,
  chevronRight: <path d="m9 5 7 7-7 7" />,
  menu: <path d="M4 8h16M4 16h16" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  expand: <path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" />,
  facebook: (
    <path d="M14.5 3.5h-2.2A3.8 3.8 0 0 0 8.5 7.3v2.4H6v3.4h2.5v7.4h3.4v-7.4h2.6l.5-3.4h-3.1V7.6c0-.6.4-1 1-1h1.6Z" />
  ),
  instagram: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="3.8" />
      <circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" stroke="none" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  map: (
    <>
      <path d="m3.5 6.5 5.5-2.5 6 2.5 5.5-2.5v13.5l-5.5 2.5-6-2.5-5.5 2.5Z" />
      <path d="M9 4v13.5M15 6.5V20" />
    </>
  ),
  spinner: <path d="M12 3.5a8.5 8.5 0 1 0 8.5 8.5" />,
} as const;

export type IconName = keyof typeof paths;

interface IconProps extends Omit<SVGProps<SVGSVGElement>, "name"> {
  name: IconName;
  size?: number;
  /** Provide a title only when the icon carries meaning on its own. */
  title?: string;
}

export function Icon({ name, size = 20, title, className, ...rest }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={title ? undefined : true}
      role={title ? "img" : undefined}
      focusable="false"
      className={className}
      {...rest}
    >
      {title ? <title>{title}</title> : null}
      {paths[name]}
    </svg>
  );
}
