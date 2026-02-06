import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

const Dialog = DialogPrimitive.Root;
const DialogTrigger = DialogPrimitive.Trigger;
const DialogPortal = DialogPrimitive.Portal;
const DialogClose = DialogPrimitive.Close;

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

const DialogOverlay = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Overlay
    ref={ref}
    className={cn(
      [
        "fixed inset-0 z-50",
        // premium dim + blur
        "bg-black/60 backdrop-blur-md",
        // subtle noise/light overlay look
        "after:pointer-events-none after:absolute after:inset-0 after:bg-[radial-gradient(circle_at_20%_10%,rgba(255,255,255,0.06),transparent_35%)]",
        // animations
        "data-[state=open]:animate-in data-[state=closed]:animate-out",
        "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
        "motion-reduce:transition-none",
      ].join(" "),
      className
    )}
    {...props}
  />
));
DialogOverlay.displayName = DialogPrimitive.Overlay.displayName;

const DialogContent = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> & {
    showClose?: boolean;
    /** adds a premium glass style */
    glass?: boolean;
  }
>(({ className, children, showClose = true, glass = true, ...props }, ref) => {
  const reducedMotion = usePrefersReducedMotion();

  return (
    <DialogPortal>
      <DialogOverlay />
      <DialogPrimitive.Content
        ref={ref}
        className={cn(
          [
            "fixed left-1/2 top-1/2 z-50 grid w-full max-w-lg -translate-x-1/2 -translate-y-1/2 gap-4",
            "rounded-2xl border p-6",
            // base surface
            glass
              ? "bg-background/70 backdrop-blur-xl border-white/10 shadow-[0_20px_70px_-30px_rgba(0,0,0,0.65)]"
              : "bg-background shadow-lg",
            // animations (smooth + premium)
            "data-[state=open]:animate-in data-[state=closed]:animate-out",
            "data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0",
            "data-[state=open]:zoom-in-[0.98] data-[state=closed]:zoom-out-[0.98]",
            "data-[state=open]:slide-in-from-top-[52%] data-[state=closed]:slide-out-to-top-[52%]",
            "duration-300 ease-out",
            "motion-reduce:transition-none",
            // focus ring
            "focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            // overflow for shine
            "overflow-hidden",
          ].join(" "),
          className
        )}
        {...props}
      >
        {/* ✨ Shine sweep (only if motion allowed) */}
        {!reducedMotion && (
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-0 opacity-0",
              "data-[state=open]:opacity-100",
              "before:absolute before:inset-0 before:-translate-x-[140%]",
              "before:bg-gradient-to-r before:from-transparent before:via-white/18 before:to-transparent",
              "data-[state=open]:before:animate-[dialog_shine_900ms_ease-out]",
              "dark:before:via-white/10"
            )}
          />
        )}

        {/* subtle top highlight */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgba(255,255,255,0.10),transparent_40%)] dark:bg-[linear-gradient(to_bottom,rgba(255,255,255,0.06),transparent_40%)]"
        />

        <div className="relative z-10">{children}</div>

        {showClose && (
          <DialogPrimitive.Close
            className={cn(
              [
                "absolute right-4 top-4 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full",
                "bg-foreground/5 text-foreground/80",
                "transition-all duration-200",
                "hover:bg-foreground/10 hover:text-foreground",
                "hover:shadow-md hover:-translate-y-[1px]",
                "active:translate-y-0 active:scale-[0.98]",
                "focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                "disabled:pointer-events-none disabled:opacity-50",
                "motion-reduce:transition-none motion-reduce:hover:transform-none",
              ].join(" ")
            )}
          >
            <X
              className={cn(
                "h-4 w-4 transition-transform duration-200",
                !reducedMotion && "group-hover:rotate-90"
              )}
              aria-label="Close"
            />
          </DialogPrimitive.Close>
        )}

        <style jsx global>{`
          @keyframes dialog_shine {
            0% {
              transform: translateX(-140%);
            }
            100% {
              transform: translateX(140%);
            }
          }
        `}</style>
      </DialogPrimitive.Content>
    </DialogPortal>
  );
});
DialogContent.displayName = DialogPrimitive.Content.displayName;

const DialogHeader = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "flex flex-col space-y-1.5 text-center sm:text-left",
      className
    )}
    {...props}
  />
);

const DialogFooter = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end",
      className
    )}
    {...props}
  />
);

const DialogTitle = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Title
    ref={ref}
    className={cn("text-lg font-semibold leading-none tracking-tight", className)}
    {...props}
  />
));
DialogTitle.displayName = DialogPrimitive.Title.displayName;

const DialogDescription = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Description
    ref={ref}
    className={cn("text-sm text-muted-foreground", className)}
    {...props}
  />
));
DialogDescription.displayName = DialogPrimitive.Description.displayName;

export {
  Dialog,
  DialogPortal,
  DialogOverlay,
  DialogClose,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
};
