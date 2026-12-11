import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-wide ring-1 ring-inset transition-colors",
  {
    variants: {
      variant: {
        modern:
          "bg-[var(--bg-elev)] text-[var(--text)] ring-[var(--line-2)]",
        signal: "bg-[var(--blue-10)] text-[var(--accent-blue)] ring-[var(--blue-25)]",
        emerald: "bg-[var(--live-12)] text-[var(--live)] ring-[var(--live-25)]",
        amber: "bg-[#e5a041]/12 text-[#e5a041] ring-[#e5a041]/25",
        indigo: "bg-[#818cf8]/12 text-[#818cf8] ring-[#818cf8]/25",
        neutral: "bg-[var(--bg-sunk)] text-[var(--text-2)] ring-[var(--line)]",
      },
      shape: {
        pill: "rounded-full px-2.5 py-0.5",
        rect: "rounded-md px-2 py-0.5",
      },
    },
    defaultVariants: {
      variant: "modern",
      shape: "pill",
    },
  },
);

const DOT_COLOR_MAP: Record<NonNullable<BadgeProps["dotColor"]>, string> = {
  emerald: "bg-[var(--live)]",
  signal: "bg-[var(--accent-blue)]",
  amber: "bg-[#e5a041]",
  ink: "bg-[var(--text)]",
};

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  dot?: boolean;
  dotColor?: "emerald" | "signal" | "amber" | "ink";
  pulse?: boolean;
}

export function Badge({
  className,
  variant,
  shape,
  dot = false,
  dotColor = "emerald",
  pulse = false,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(badgeVariants({ variant, shape }), className)}
      {...props}
    >
      {dot && (
        <span
          aria-hidden="true"
          className={cn(
            "size-1.5 shrink-0 rounded-full",
            DOT_COLOR_MAP[dotColor],
            pulse && "animate-pulse",
          )}
        />
      )}
      {children}
    </span>
  );
}
