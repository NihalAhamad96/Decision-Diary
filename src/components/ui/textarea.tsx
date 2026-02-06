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

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: boolean;
  success?: boolean;
  /** auto-expand height to fit content */
  autoGrow?: boolean;
  /** show character counter (uses maxLength) */
  showCount?: boolean;
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      className,
      error = false,
      success = false,
      autoGrow = false,
      showCount = false,
      maxLength,
      onChange,
      ...props
    },
    ref
  ) => {
    const reducedMotion = usePrefersReducedMotion();
    const innerRef = React.useRef<HTMLTextAreaElement | null>(null);

    // merge refs
    React.useImperativeHandle(ref, () => innerRef.current as HTMLTextAreaElement);

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      if (autoGrow && innerRef.current) {
        innerRef.current.style.height = "auto";
        innerRef.current.style.height = `${innerRef.current.scrollHeight}px`;
      }
      onChange?.(e);
    };

    React.useEffect(() => {
      if (autoGrow && innerRef.current) {
        innerRef.current.style.height = "auto";
        innerRef.current.style.height = `${innerRef.current.scrollHeight}px`;
      }
    }, [autoGrow]);

    const valueLength =
      typeof props.value === "string" ? props.value.length : undefined;

    return (
      <div className="relative group">
        {/* 🌈 focus glow */}
        {!reducedMotion && (
          <span
            aria-hidden
            className={cn(
              "pointer-events-none absolute inset-0 rounded-md opacity-0 transition-opacity duration-300",
              "group-focus-within:opacity-100",
              error
                ? "bg-[radial-gradient(700px_circle_at_50%_0%,rgba(239,68,68,0.25),transparent_45%)]"
                : success
                ? "bg-[radial-gradient(700px_circle_at_50%_0%,rgba(34,197,94,0.25),transparent_45%)]"
                : "bg-[radial-gradient(700px_circle_at_50%_0%,rgba(99,102,241,0.25),transparent_45%)]"
            )}
          />
        )}

        <textarea
          ref={innerRef}
          className={cn(
            // base
            "relative z-10 flex w-full min-h-[96px] rounded-md px-3 py-2 text-sm",
            "bg-background/70 backdrop-blur-md",
            "border transition-all duration-200 ease-out",
            "placeholder:text-muted-foreground",
            "resize-y",

            // states
            error
              ? "border-destructive/60 focus-visible:ring-destructive/40"
              : success
              ? "border-emerald-500/60 focus-visible:ring-emerald-500/40"
              : "border-input focus-visible:ring-ring/40",

            // focus
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            !reducedMotion && "focus:-translate-y-[1px] focus:shadow-md",

            // disabled
            "disabled:cursor-not-allowed disabled:opacity-50",

            className
          )}
          maxLength={maxLength}
          onChange={handleChange}
          {...props}
        />

        {/* 🔢 character counter */}
        {showCount && typeof maxLength === "number" && (
          <div className="mt-1 flex justify-end text-xs text-muted-foreground">
            <span
              className={cn(
                valueLength && valueLength > maxLength * 0.9 && "text-warning"
              )}
            >
              {valueLength ?? 0}/{maxLength}
            </span>
          </div>
        )}
      </div>
    );
  }
);

Textarea.displayName = "Textarea";

export { Textarea };
