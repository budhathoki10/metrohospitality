import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon, type IconName } from "./Icon";

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "light" | "outline-light";
export type ButtonSize = "md" | "lg";

const base =
  "relative inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-[4px] font-medium transition-[background-color,border-color,color] duration-150 ease-out aria-disabled:pointer-events-none aria-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-navy-900 text-white hover:bg-navy-800 active:bg-navy-950",
  secondary: "bg-green-900 text-white hover:bg-green-950 active:bg-green-950",
  outline: "border border-line-strong bg-surface text-ink hover:border-ink-3 active:bg-surface-2",
  ghost: "text-navy-900 hover:bg-navy-900/[0.06] active:bg-navy-900/10",
  light: "bg-white text-navy-900 hover:bg-canvas active:bg-surface-2",
  "outline-light": "border border-white/30 text-white hover:border-white/70 hover:bg-white/[0.06] active:bg-white/10",
};

const sizes: Record<ButtonSize, string> = {
  md: "h-10 px-4 text-[0.9375rem]",
  lg: "h-12 px-5 text-base",
};

interface StyleProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: IconName;
  iconPosition?: "start" | "end";
  loading?: boolean;
  className?: string;
  children: ReactNode;
}

type LinkProps = StyleProps &
  Omit<ComponentPropsWithoutRef<"a">, keyof StyleProps> & {
    href: string;
    /** Opens in a new tab and announces it to screen readers. */
    external?: boolean;
  };

type NativeButtonProps = StyleProps &
  Omit<ComponentPropsWithoutRef<"button">, keyof StyleProps> & { href?: undefined; external?: never };

export type ButtonProps = LinkProps | NativeButtonProps;

export function buttonClasses(variant: ButtonVariant = "primary", size: ButtonSize = "md", className?: string) {
  return cn(base, variants[variant], sizes[size], className);
}

function ButtonContent({ icon, iconPosition = "start", loading, children }: Omit<StyleProps, "className">) {
  const iconEl = loading ? (
    <Icon name="spinner" size={18} className="animate-spin" />
  ) : icon ? (
    <Icon name={icon} size={18} />
  ) : null;
  return (
    <>
      {iconPosition === "start" && iconEl}
      <span>{children}</span>
      {iconPosition === "end" && iconEl}
    </>
  );
}

export function Button(props: ButtonProps) {
  if (props.href !== undefined) {
    const { variant, size, icon, iconPosition, loading, className, children, href, external, ...rest } = props;
    const classes = buttonClasses(variant, size, className);
    const content = (
      <ButtonContent icon={icon} iconPosition={iconPosition} loading={loading}>
        {children}
      </ButtonContent>
    );
    if ((href.startsWith("/") || href.startsWith("#")) && !external) {
      return (
        <Link href={href} className={classes} aria-busy={loading || undefined} {...rest}>
          {content}
        </Link>
      );
    }
    return (
      <a
        href={href}
        className={classes}
        aria-busy={loading || undefined}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        {...rest}
      >
        {content}
        {external ? <span className="sr-only"> (opens in a new tab)</span> : null}
      </a>
    );
  }

  const { variant, size, icon, iconPosition, loading, className, children, type, disabled, ...rest } = props;
  return (
    <button
      type={type ?? "button"}
      className={buttonClasses(variant, size, className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      <ButtonContent icon={icon} iconPosition={iconPosition} loading={loading}>
        {children}
      </ButtonContent>
    </button>
  );
}
