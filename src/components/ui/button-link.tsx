import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

type Variant = "signature" | "ghost" | "ink" | "link";

export function Arrow({ className }: { className?: string }) {
  return (
    <svg
      className={cn("btn-arrow h-3 w-3 shrink-0", className)}
      viewBox="0 0 12 12"
      fill="none"
      aria-hidden="true"
    >
      <path d="M1 6h10M6.5 1.5 11 6l-4.5 4.5" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

type ButtonLinkProps = ComponentProps<typeof Link> & {
  variant?: Variant;
  arrow?: boolean;
};

/** Link styled as a pill button (or `link`: text with a drawn underline). */
export function ButtonLink({
  variant = "signature",
  arrow = true,
  className,
  children,
  ...props
}: ButtonLinkProps) {
  const base = variant === "link" ? "link-draw" : cn("btn", `btn-${variant}`);
  return (
    <Link className={cn(base, className)} {...props}>
      <span>{children}</span>
      {arrow ? <Arrow /> : null}
    </Link>
  );
}
