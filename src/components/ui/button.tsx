import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  [
    // base
    "group relative inline-flex items-center justify-center whitespace-nowrap",
    "rounded-md text-sm font-semibold tracking-wide",
    "ring-offset-background",
    "transition-all duration-300 ease-out",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
    "disabled:pointer-events-none disabled:opacity-50",
    "active:scale-[0.98]",
    // better tactile feel
    "hover:-translate-y-0.5 hover:shadow-lg",
    "motion-reduce:transition-none motion-reduce:hover:transform-none",
    // required for shine
    "overflow-hidden",
  ].join(" "),
  {
    variants: {
      variant: {
        default: [
          "bg-primary text-primary-foreground",
          "hover:brightness-110",
          "shadow-sm",
        ].join(" "),

        destructive: [
          "bg-destructive text-destructive-foreground",
          "hover:brightness-110",
          "shadow-sm",
        ].join(" "),

        outline: [
          "border border-input bg-background text-foreground",
          "hover:bg-accent/40 hover:text-accent-foreground",
          "shadow-sm",
        ].join(" "),

        secondary: [
          "bg-secondary text-secondary-foreground",
          "hover:bg-secondary/85",
          "shadow-sm",
        ].join(" "),

        ghost: [
          "bg-transparent text-foreground",
          "hover:bg-accent/40 hover:text-accent-foreground",
        ].join(" "),

        link: [
          "bg-transparent text-primary underline-offset-4",
          "hover:underline hover:opacity-90",
          "shadow-none hover:shadow-none hover:translate-y-0",
        ].join(" "),

        // NEW: gradient button (premium)
        gradient: [
          "border border-white/10 text-white",
          "bg-gradient-to-r from-fuchsia-500 via-violet-500 to-indigo-500",
          "hover:brightness-110",
          "shadow-[0_10px_30px_-12px_rgba(99,102,241,0.65)]",
        ].join(" "),

        // NEW: soft button (subtle modern UI)
        soft: [
          "bg-foreground/5 text-foreground border border-foreground/10",
          "hover:bg-foreground/10",
          "shadow-sm",
        ].join(" "),
      },

      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 px-3 rounded-md",
        lg: "h-11 px-8 rounded-md",
        icon: "h-10 w-10",
        xl: "h-12 px-10 text-base rounded-lg",
        pill: "h-10 px-6 rounded-full",
      },

      glow: {
        none: "",
        soft:
          "hover:shadow-[0_18px_50px_-22px_rgba(0,0,0,0.35)] dark:hover:shadow-[0_18px_50px_-22px_rgba(0,0,0,0.65)]",
        color:
          "hover:shadow-[0_18px_60px_-26px_rgba(99,102,241,0.7)]",
      },

      shine: {
        none: "",
        on: "before:content-[''] before:absolute before:inset-0 before:-translate-x-[140%] before:bg-gradient-to-r before:from-transparent before:via-white/25 before:to-transparent before:opacity-0 hover:before:opacity-100 hover:before:animate-[shine_1.1s_ease-in-out]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
      glow: "soft",
      shine: "on",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, glow, shine, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";

    return (
      <>
        <Comp
          className={cn(buttonVariants({ variant, size, glow, shine, className }))}
          ref={ref}
          {...props}
        />
        {/* keyframes for shine */}
        <style jsx global>{`
          @keyframes shine {
            0% {
              transform: translateX(-140%);
            }
            100% {
              transform: translateX(140%);
            }
          }
        `}</style>
      </>
    );
  }
);

Button.displayName = "Button";

export { Button, buttonVariants };
