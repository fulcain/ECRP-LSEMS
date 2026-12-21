import { cn } from "@/lib/utils";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import * as React from "react";

const buttonVariants = cva(
  "inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-[color,background-color,border-color,transform] duration-200 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 disabled:active:scale-100 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background aria-invalid:ring-destructive/20 aria-invalid:border-destructive",
  {
    variants: {
      // Every variant reads a token. Hardcoding `blue-600` here is what made a
      // "primary" action blue in a button and near-white in a badge.
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-[inset_0_1px_0_0_color-mix(in_oklch,white_22%,transparent),0_10px_28px_-14px_color-mix(in_oklch,var(--primary)_80%,transparent)] hover:brightness-110",
        destructive:
          "bg-destructive text-white shadow-xs hover:bg-[color-mix(in_oklch,var(--destructive)_90%,var(--surface))]",
        outline:
          "border border-border/80 bg-surface-raised text-foreground shadow-[inset_0_1px_0_0_color-mix(in_oklch,var(--foreground)_6%,transparent),0_6px_18px_-12px_color-mix(in_oklch,var(--primary)_50%,transparent)] hover:border-primary/40 hover:bg-surface-hover hover:text-foreground",
        secondary:
          "border border-border/70 bg-secondary text-secondary-foreground shadow-xs hover:border-primary/30 hover:bg-surface-hover",
        ghost:
          "border border-border/70 bg-secondary text-foreground shadow-xs hover:border-primary/30 hover:bg-surface-hover hover:text-foreground",
        link: "text-primary underline-offset-4 hover:underline",
        gradient:
          "bg-gradient-to-r from-primary to-info text-primary-foreground shadow-sm hover:brightness-110",
      },
      size: {
        default: "h-9 px-4 py-2 has-[>svg]:px-3",
        sm: "h-8 gap-1.5 px-3 has-[>svg]:px-2.5",
        lg: "h-10 px-6 has-[>svg]:px-4",
        icon: "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  loading = false,
  disabled,
  children,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
    /** Shows a spinner and blocks interaction while an action is in flight. */
    loading?: boolean;
  }) {
  if (asChild) {
    // Slot's props carry no `disabled` of their own - the child decides that
    // for itself - so it only travels when the caller set it.
    const slotProps =
      disabled !== undefined ? { disabled } : ({} as Record<string, never>);
    return (
      <Slot
        data-slot="button"
        className={cn(buttonVariants({ variant, size, className }))}
        aria-busy={loading || undefined}
        {...slotProps}
        {...props}
      >
        {children}
      </Slot>
    );
  }

  return (
    <button
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      aria-busy={loading || undefined}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <Loader2 className="animate-spin" aria-hidden="true" />
      )}
      {children}
    </button>
  );
}

export { Button, buttonVariants };
