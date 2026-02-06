import * as React from "react";
import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";

const Select = SelectPrimitive.Root;
const SelectGroup = SelectPrimitive.Group;
const SelectValue = SelectPrimitive.Value;

/** Optional: respect reduced motion */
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

const SelectTrigger = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Trigger>
>(({ className, children, ...props }, ref) => {
  const reducedMotion = usePrefersReducedMotion();

  return (
    <SelectPrimitive.Trigger
      ref={ref}
      className={cn(
        [
          "group relative flex h-10 w-full items-center justify-between gap-2 rounded-md px-3 py-2 text-sm",
          "border border-input bg-background/70 backdrop-blur-md",
          "shadow-sm",
          "transition-all duration-200 ease-out",
          "hover:-translate-y-[1px] hover:shadow-md",
          "focus:outline-none focus:ring-2 focus:ring-ring/50 focus:ring-offset-2 focus:ring-offset-background",
          "disabled:cursor-not-allowed disabled:opacity-50",
          "[&>span]:line-clamp-1",
          "motion-reduce:transition-none motion-reduce:hover:transform-none",
        ].join(" "),
        className
      )}
      {...props}
    >
      {/* subtle focus glow */}
      {!reducedMotion && (
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-0 rounded-md opacity-0 transition-opacity duration-300",
            "group-focus-within:opacity-100",
            "bg-[radial-gradient(600px_circle_at_50%_0%,rgba(99,102,241,0.22),transparent_45%)]"
          )}
        />
      )}

      <span className="relative z-10 flex-1">{children}</span>

      <SelectPrimitive.Icon asChild>
        <ChevronDown
          className={cn(
            "relative z-10 h-4 w-4 text-muted-foreground transition-transform duration-200",
            !reducedMotion && "group-data-[state=open]:rotate-180"
          )}
        />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  );
});
SelectTrigger.displayName = SelectPrimitive.Trigger.displayName;

const SelectScrollUpButton = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.ScrollUpButton>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.ScrollUpButton>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.ScrollUpButton
    ref={ref}
    className={cn(
      "flex cursor-default items-center justify-center py-1 text-muted-foreground",
      className
    )}
    {...props}
  >
    <ChevronUp className="h-4 w-4" />
  </SelectPrimitive.ScrollUpButton>
));
SelectScrollUpButton.displayName = SelectPrimitive.ScrollUpButton.displayName;

const SelectScrollDownButton = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.ScrollDownButton>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.ScrollDownButton>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.ScrollDownButton
    ref={ref}
    className={cn(
      "flex cursor-default items-center justify-center py-1 text-muted-foreground",
      className
    )}
    {...props}
  >
    <ChevronDown className="h-4 w-4" />
  </SelectPrimitive.ScrollDownButton>
));
SelectScrollDownButton.displayName = SelectPrimitive.ScrollDownButton.displayName;

const SelectContent = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Content>
>(({ className, children, position = "popper", ...props }, ref) => {
  const reducedMotion = usePrefersReducedMotion();

  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        ref={ref}
        position={position}
        className={cn(
          [
            "relative z-50 max-h-96 min-w-[8rem] overflow-hidden rounded-xl border",
            "bg-popover/75 backdrop-blur-xl text-popover-foreground",
            "shadow-[0_18px_60px_-28px_rgba(0,0,0,0.65)]",
            // smoother open/close
            "data-[state=open]:animate-in data-[state=closed]:animate-out",
            "data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0",
            "data-[state=open]:zoom-in-[0.98] data-[state=closed]:zoom-out-[0.98]",
            "data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2",
            "duration-200 ease-out",
            !reducedMotion ? "" : "motion-reduce:transition-none",
          ].join(" "),
          position === "popper" &&
            "data-[side=bottom]:translate-y-2 data-[side=top]:-translate-y-2 data-[side=left]:-translate-x-2 data-[side=right]:translate-x-2",
          className
        )}
        {...props}
      >
        {/* subtle top highlight */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgba(255,255,255,0.10),transparent_40%)] dark:bg-[linear-gradient(to_bottom,rgba(255,255,255,0.06),transparent_40%)]"
        />

        <SelectScrollUpButton />

        <SelectPrimitive.Viewport
          className={cn(
            "relative z-10 p-1",
            position === "popper" &&
              "h-[var(--radix-select-trigger-height)] w-full min-w-[var(--radix-select-trigger-width)]"
          )}
        >
          {children}
        </SelectPrimitive.Viewport>

        <SelectScrollDownButton />
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  );
});
SelectContent.displayName = SelectPrimitive.Content.displayName;

const SelectItem = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Item>
>(({ className, children, ...props }, ref) => {
  const reducedMotion = usePrefersReducedMotion();

  return (
    <SelectPrimitive.Item
      ref={ref}
      className={cn(
        [
          "relative flex w-full cursor-default select-none items-center rounded-lg py-2 pl-9 pr-2 text-sm outline-none",
          "transition-colors duration-150",
          "focus:bg-accent/50 focus:text-accent-foreground",
          "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
          // subtle hover (works when navigating with mouse)
          !reducedMotion && "hover:bg-accent/35",
        ].join(" "),
        className
      )}
      {...props}
    >
      {/* selected check */}
      <span className="absolute left-2 flex h-4 w-4 items-center justify-center rounded-md bg-foreground/5">
        <SelectPrimitive.ItemIndicator>
          <Check className="h-4 w-4" />
        </SelectPrimitive.ItemIndicator>
      </span>

      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    </SelectPrimitive.Item>
  );
});
SelectItem.displayName = SelectPrimitive.Item.displayName;

/** Optional but useful */
const SelectLabel = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Label>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Label>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.Label
    ref={ref}
    className={cn("px-2 py-1.5 text-xs font-semibold text-muted-foreground", className)}
    {...props}
  />
));
SelectLabel.displayName = SelectPrimitive.Label.displayName;

const SelectSeparator = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Separator>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Separator>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.Separator
    ref={ref}
    className={cn("my-1 h-px bg-border/70", className)}
    {...props}
  />
));
SelectSeparator.displayName = SelectPrimitive.Separator.displayName;

export {
  Select,
  SelectGroup,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectLabel,
  SelectSeparator,
};
