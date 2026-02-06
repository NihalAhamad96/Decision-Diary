import * as React from "react";
import { cn } from "@/lib/utils";

// ✅ Optional: respect reduced motion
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

const Card = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => {
    const reducedMotion = usePrefersReducedMotion();

    return (
      <div
        ref={ref}
        className={cn(
          // base
          "group relative overflow-hidden rounded-2xl border bg-card text-card-foreground",
          // depth + motion
          "shadow-sm transition-[transform,box-shadow,border-color] duration-300 ease-out",
          !reducedMotion && "hover:shadow-xl hover:border-border/70",
          // enable 3D transforms
          !reducedMotion && "will-change-transform [transform-style:preserve-3d]",
          // focus ring
          "focus-within:ring-2 focus-within:ring-primary/30 focus-within:ring-offset-2 focus-within:ring-offset-background",

          // 🎨 glow layer (pointer tracked)
          "before:pointer-events-none before:absolute before:inset-0 before:rounded-2xl",
          "before:bg-[radial-gradient(900px_circle_at_var(--x,50%)_var(--y,0%),rgba(99,102,241,0.22),transparent_45%)]",
          "before:opacity-0 before:transition-opacity before:duration-300",
          "hover:before:opacity-100",

          // ✨ subtle top light
          "after:pointer-events-none after:absolute after:inset-0 after:rounded-2xl",
          "after:bg-[linear-gradient(to_bottom,rgba(255,255,255,0.08),transparent_35%)] dark:after:bg-[linear-gradient(to_bottom,rgba(255,255,255,0.05),transparent_35%)]",

          className
        )}
        // ✅ Pointer-tracked highlight + 3D tilt
        onMouseMove={(e) => {
          if (reducedMotion) return;

          const el = e.currentTarget;
          const rect = el.getBoundingClientRect();

          const px = (e.clientX - rect.left) / rect.width;  // 0..1
          const py = (e.clientY - rect.top) / rect.height;  // 0..1

          // for radial glow position
          el.style.setProperty("--x", `${px * 100}%`);
          el.style.setProperty("--y", `${py * 100}%`);

          // subtle 3D tilt
          const rotateX = (0.5 - py) * 6; // tilt range
          const rotateY = (px - 0.5) * 8;

          el.style.transform = `translateY(-4px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
        }}
        onMouseLeave={(e) => {
          if (reducedMotion) return;
          const el = e.currentTarget;
          el.style.transform = "translateY(0px) rotateX(0deg) rotateY(0deg)";
          el.style.setProperty("--x", `50%`);
          el.style.setProperty("--y", `0%`);
        }}
        {...props}
      >
        {/* ✨ shimmer sweep (premium shine on hover) */}
        {!reducedMotion && (
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300",
              "group-hover:opacity-100",
              "before:absolute before:inset-0 before:-translate-x-[140%]",
              "before:bg-gradient-to-r before:from-transparent before:via-white/20 before:to-transparent",
              "group-hover:before:animate-[card_shine_1.1s_ease-in-out] dark:before:via-white/10"
            )}
          />
        )}

        {props.children}

        {/* keyframes for shimmer */}
        <style jsx global>{`
          @keyframes card_shine {
            0% {
              transform: translateX(-140%);
            }
            100% {
              transform: translateX(140%);
            }
          }
        `}</style>
      </div>
    );
  }
);
Card.displayName = "Card";

const CardHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "flex flex-col space-y-1.5 p-6",
        // subtle header movement
        "transition-transform duration-300 ease-out",
        "group-hover:translate-y-[-1px]",
        className
      )}
      {...props}
    />
  )
);
CardHeader.displayName = "CardHeader";

const CardTitle = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLHeadingElement>>(
  ({ className, ...props }, ref) => (
    <h3
      ref={ref}
      className={cn(
        "text-2xl font-semibold leading-none tracking-tight",
        "transition-colors duration-300",
        "group-hover:text-foreground",
        className
      )}
      {...props}
    />
  )
);
CardTitle.displayName = "CardTitle";

const CardDescription = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(
  ({ className, ...props }, ref) => (
    <p
      ref={ref}
      className={cn(
        "text-sm text-muted-foreground",
        "transition-colors duration-300 group-hover:text-muted-foreground/90",
        className
      )}
      {...props}
    />
  )
);
CardDescription.displayName = "CardDescription";

const CardContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "p-6 pt-0",
        // reveal content slightly
        "transition-[opacity,transform] duration-300 ease-out",
        "opacity-95 translate-y-[2px]",
        "group-hover:opacity-100 group-hover:translate-y-0",
        className
      )}
      {...props}
    />
  )
);
CardContent.displayName = "CardContent";

const CardFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "flex items-center p-6 pt-0",
        // footer reveal (clean)
        "transition-[transform,opacity] duration-300 ease-out",
        "opacity-90 translate-y-[3px]",
        "group-hover:opacity-100 group-hover:translate-y-0",
        className
      )}
      {...props}
    />
  )
);
CardFooter.displayName = "CardFooter";

export { Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent };
