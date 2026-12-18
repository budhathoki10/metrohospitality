import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon, type IconName } from "./Icon";

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "light" | "outline-light";
export type ButtonSize = "md" | "lg";

/*
 * Square-shouldered buttons with a thin border: closer to a printed
 * invitation than an app. Charcoal on ivory, ivory on charcoal.
 */
const base =
  "relative inline-flex select-none items-center justify-center gap-2.5 whitespace-nowrap rounded-[2px] font-sans font-semibold tracking-[0.01em] transition-[background-color,border-color,color,transform] duration-200 ease-[var(--ease-out-soft)] active:translate-y-px aria-disabled:pointer-events-none aria-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-charcoal text-ivory hover:bg-charcoal-3 active:bg-charcoal-deep",
  secondary: "bg-gold text-charcoal hover:bg-gold-light active:bg-gold",
  outline: "border border-charcoal/30 text-ink hover:border-charcoal hover:bg-charcoal/[0.04] active:bg-charcoal/[0.08]",
  ghost: "text-ink hover:bg-charcoal/[0.05] active:bg-charcoal/[0.09]",
  light: "bg-ivory text-charcoal hover:bg-white active:bg-ivory-2",
  "outline-light": "border border-ivory/40 text-ivory hover:border-ivory hover:bg-ivory/[0.08] active:bg-ivory/[0.14]",
};

const sizes: Record<ButtonSize, string> = {
  md: "h-11 px-5 text-[0.9375rem]",
  lg: "h-[3.25rem] px-7 text-base",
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
