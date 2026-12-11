import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const sizes = {
  xs: "h-7 gap-1.5 px-2 text-xs",
  sm: "h-8 gap-1.5 px-2.5 text-sm",
  md: "h-9 gap-2 px-3.5 text-sm",
  lg: "h-10 gap-2 px-4 text-sm",
  /** Page-level calls to action, such as the landing page hero. */
  xl: "h-11 gap-2 px-5 text-[15px]",
  icon: "size-9 justify-center",
  "icon-sm": "size-8 justify-center",
  "icon-xs": "size-7 justify-center rounded-sm",
} as const;

const variants = {
  primary: "bg-accent font-semibold text-white hover:bg-accent-strong",
  secondary: "border border-line-strong bg-canvas font-medium text-ink hover:bg-hover",
  ghost: "bg-transparent text-ink-2 hover:bg-hover hover:text-ink",
  danger: "bg-danger-solid font-semibold text-white hover:brightness-90",
  dashed:
    "border border-dashed border-line-strong bg-transparent font-medium text-muted hover:border-accent-line hover:bg-accent-tint hover:text-accent",
} as const;

export type ButtonVariant = keyof typeof variants;
export type ButtonSize = keyof typeof sizes;

/** Classes for elements styled as buttons, such as a Next.js `<Link>`. */
export function buttonClass({
  variant = "secondary",
  size = "md",
  className,
}: { variant?: ButtonVariant; size?: ButtonSize; className?: string } = {}) {
  return cn(
    "inline-flex shrink-0 items-center rounded-md whitespace-nowrap transition-colors [&_svg]:shrink-0",
    sizes[size],
    variants[variant],
    className
  );
}

export interface ButtonProps extends ComponentProps<"button"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function Button({
  variant = "secondary",
  size = "md",
  type = "button",
  className,
  ...props
}: ButtonProps) {
  return <button type={type} className={buttonClass({ variant, size, className })} {...props} />;
}
