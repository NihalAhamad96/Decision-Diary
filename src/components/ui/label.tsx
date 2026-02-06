import * as React from "react";
import * as LabelPrimitive from "@radix-ui/react-label";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const labelVariants = cva(
  [
    // base
    "text-sm font-medium leading-none",
    "text-foreground/80",
    "transition-all duration-200 ease-out",
    // disabled
    "peer-disabled:cursor-not-allowed peer-disabled:opacity-60",
    // react to input focus
    "peer-focus:text-foreground",
    "peer-focus:translate-y-[-1px]",
  ].join(" "),
  {
    variants: {
      variant: {
        default: "text-foreground/80",
        muted: "text-muted-foreground",
        success: "text-emerald-600 dark:text-emerald-400",
        error: "text-destructive",
      },
      size: {
        sm: "text-xs",
        md: "text-sm",
        lg: "text-base",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
    },
  }
);

export interface LabelProps
  extends React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root>,
    VariantProps<typeof labelVariants> {
  /** shows a small required indicator */
  required?: boolean;
}

const Label = React.forwardRef<
  React.ElementRef<typeof LabelPrimitive.Root>,
  LabelProps
>(({ className, variant, size, required = false, children, ...props }, ref) => (
  <LabelPrimitive.Root
    ref={ref}
    className={cn(
      "inline-flex items-center gap-1",
      labelVariants({ variant, size }),
      className
    )}
    {...props}
  >
    <span>{children}</span>

    {required && (
      <span
        aria-hidden="true"
        className={cn(
          "text-destructive transition-opacity duration-200",
          "opacity-70 peer-focus:opacity-100"
        )}
      >
        *
      </span>
    )}
  </LabelPrimitive.Root>
));

Label.displayName = LabelPrimitive.Root.displayName;

export { Label };
