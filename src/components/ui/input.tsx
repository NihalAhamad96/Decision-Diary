import * as React from "react";
import { cn } from "@/lib/utils";

/** Respect reduced motion */
function usePrefersReducedMotion() {
  const [reduced, setReduced] = React.useState(false);
  React.useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReduced(media.matches);
    onChange();
    media.addEventListener?.("change", onChange);
    return () => media.removeEventListener?.("change", onChange);
  }, []);
  return reduced;
}

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
  success?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      type,
      error = false,
      success = false,
      leftIcon,
      rightIcon,
      ...props
    },
    ref
  ) => {
    const reducedMotion = usePrefersReducedMotion();

    return (
      <div className="relative group">
        {/* 🌈 Focus glow */}
        {!reducedMotion && (
          <span
            aria-hidden
            className={cn(
              "pointer-events-none absolute inset-0 rounded-md opacity-0 transition-opacity duration-300",
              "group-focus-within:opacity-100",
              error
                ? "bg-[radial-gradient(600px_circle_at_50%_0%,rgba(239,68,68,0.25),transparent_40%)]"
                : success
                ? "bg-[radial-gradient(600px_circle_at_50%_0%,rgba(34,197,94,0.25),transparent_40%)]"
                : "bg-[radial-gradient(600px_circle_at_50%_0%,rgba(99,102,241,0.25),transparent_40%)]"
            )}
          />
        )}

        {/* left icon */}
        {leftIcon && (
          <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-muted-foreground">
            {leftIcon}
          </div>
        )}

        <input
          ref={ref}
          type={type}
          className={cn(
            // base
            "relative z-10 flex h-10 w-full rounded-md px-3 py-2 text-sm",
            "bg-background/70 backdrop-blur-md",
            "border transition-all duration-200 ease-out",
            "placeholder:text-muted-foreground",

            // padding for icons
            leftIcon && "pl-9",
            rightIcon && "pr-9",

            // states
            error
              ? "border-destructive/60 focus-visible:ring-destructive/40"
              : success
              ? "border-emerald-500/60 focus-visible:ring-emerald-500/40"
              : "border-input focus-visible:ring-ring/40",

            // focus interaction
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            !reducedMotion &&
              "focus:-translate-y-[1px] focus:shadow-md",

            // disabled
            "disabled:cursor-not-allowed disabled:opacity-50",

            className
          )}
          {...props}
        />

        {/* right icon */}
        {rightIcon && (
          <div className="absolute inset-y-0 right-3 flex items-center text-muted-foreground">
            {rightIcon}
          </div>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";

export { Input };
