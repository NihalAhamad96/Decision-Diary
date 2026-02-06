import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  [
    // base
    "relative inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold",
    "tracking-wide",
    "transition-all duration-300 ease-out",
    "select-none",
    "focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
    // subtle depth + glass feel
    "shadow-sm backdrop-blur-sm",
    // hover animation
    "hover:-translate-y-[1px] hover:shadow-md active:translate-y-0 active:shadow-sm",
    // shimmer layer (hidden until hover)
    "overflow-hidden",
    // reduce motion
    "motion-reduce:transition-none motion-reduce:hover:transform-none",
  ].join(" "),
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-primary text-primary-foreground hover:brightness-110",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground hover:brightness-110",
        destructive:
          "border-transparent bg-destructive text-destructive-foreground hover:brightness-110",
        outline:
          "bg-background text-foreground hover:bg-accent/40",
        success:
          "border-emerald-500/20 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20",
        warning:
          "border-amber-500/20 bg-amber-500/15 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20",
      },
      size: {
        sm: "px-2.5 py-0.5 text-[11px]",
        md: "px-3 py-1 text-xs",
        lg: "px-3.5 py-1.5 text-sm",
      },
      glow: {
        none: "",
        soft:
          "hover:shadow-[0_10px_30px_-12px_rgba(0,0,0,0.35)] dark:hover:shadow-[0_10px_30px_-12px_rgba(0,0,0,0.6)]",
        color:
          "hover:shadow-[0_12px_40px_-18px_rgba(99,102,241,0.55)]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
      glow: "soft",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {
  /** shows a small dot before the text */
  dot?: boolean;
  /** dot will pulse (useful for "live", "active") */
  pulse?: boolean;
}

function Badge({
  className,
  variant,
  size,
  glow,
  dot = false,
  pulse = false,
  children,
  ...props
}: BadgeProps) {
  return (
    <div
      className={cn(badgeVariants({ variant, size, glow }), className)}
      {...props}
    >
      {/* shimmer sweep (only visible on hover) */}
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300",
          "group-hover:opacity-100",
          // shimmer gradient
          "before:absolute before:inset-0 before:-translate-x-full before:animate-none before:bg-gradient-to-r before:from-transparent before:via-white/25 before:to-transparent",
          "hover:before:animate-[shimmer_1.2s_ease-in-out]",
          "dark:before:via-white/10"
        )}
      />

      {/* optional dot */}
      {dot && (
        <span
          className={cn(
            "inline-block h-1.5 w-1.5 rounded-full",
            pulse && "animate-pulse",
            // dot color based on variant
            variant === "success" && "bg-emerald-500",
            variant === "warning" && "bg-amber-500",
            variant === "destructive" && "bg-red-500",
            (!variant || variant === "default") && "bg-primary-foreground/80",
            variant === "secondary" && "bg-secondary-foreground/70",
            variant === "outline" && "bg-foreground/60"
          )}
          aria-hidden="true"
        />
      )}

      <span className="relative z-10">{children}</span>

      {/* keyframes (Tailwind arbitrary animation uses this name) */}
      <style jsx global>{`
        @keyframes shimmer {
          0% {
            transform: translateX(-120%);
          }
          100% {
            transform: translateX(120%);
          }
        }
      `}</style>
    </div>
  );
}

export { Badge, badgeVariants };
