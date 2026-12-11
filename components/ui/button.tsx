"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-sans font-semibold transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--live)] disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary:
          "bg-[var(--text)] text-[var(--bg)] shadow-sm hover:opacity-90",
        secondary:
          "border border-[var(--line-2)] bg-[var(--bg-elev)] text-[var(--text)] hover:border-[var(--text-3)]",
        emerald:
          "border border-[var(--live-30)] bg-[var(--live-10)] text-[var(--live)] hover:bg-[var(--live)] hover:text-[#11100f]",
        outline:
          "border border-[var(--line-2)] bg-[var(--bg-sunk)] text-[var(--text)] hover:border-[var(--text-3)]",
        ghost: "text-[var(--text-2)] hover:bg-[var(--bg-elev)] hover:text-[var(--text)]",
      },
      size: {
        sm: "h-8 px-3.5 text-xs",
        md: "h-10 px-5 text-sm",
        lg: "h-11 px-6 text-sm",
        icon: "size-9 p-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { buttonVariants };
