import * as React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { cn } from "@/lib/utils";

const Tabs = TabsPrimitive.Root;

/** Reduced motion */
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

type TabsCtx = {
  indicatorStyle: React.CSSProperties;
  setIndicatorFromEl: (el: HTMLElement | null) => void;
  reducedMotion: boolean;
};

const TabsContext = React.createContext<TabsCtx | null>(null);

const TabsList = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>
>(({ className, ...props }, ref) => {
  const reducedMotion = usePrefersReducedMotion();
  const listRef = React.useRef<HTMLDivElement | null>(null);
  const mergedRef = (node: HTMLDivElement | null) => {
    listRef.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
  };

  const [indicatorStyle, setIndicatorStyle] = React.useState<React.CSSProperties>({
    left: 0,
    top: 0,
    width: 0,
    height: 0,
    opacity: 0,
  });

  const setIndicatorFromEl = React.useCallback(
    (el: HTMLElement | null) => {
      const list = listRef.current;
      if (!list || !el) return;

      const listRect = list.getBoundingClientRect();
      const elRect = el.getBoundingClientRect();

      setIndicatorStyle({
        left: elRect.left - listRect.left,
        top: elRect.top - listRect.top,
        width: elRect.width,
        height: elRect.height,
        opacity: 1,
      });
    },
    []
  );

  // If layout changes (responsive), keep indicator aligned
  React.useEffect(() => {
    if (!listRef.current) return;

    const ro = new ResizeObserver(() => {
      const active = listRef.current?.querySelector(
        '[data-state="active"]'
      ) as HTMLElement | null;
      setIndicatorFromEl(active);
    });

    ro.observe(listRef.current);
    return () => ro.disconnect();
  }, [setIndicatorFromEl]);

  return (
    <TabsContext.Provider value={{ indicatorStyle, setIndicatorFromEl, reducedMotion }}>
      <TabsPrimitive.List
        ref={mergedRef}
        className={cn(
          [
            "relative inline-flex items-center justify-center gap-1 rounded-2xl p-1",
            // glass list
            "border border-white/10 bg-muted/60 backdrop-blur-xl",
            "text-muted-foreground shadow-sm",
            "overflow-hidden",
          ].join(" "),
          className
        )}
        {...props}
      >
        {/* ✨ animated sliding indicator */}
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute z-0 rounded-xl",
            "bg-background/80 backdrop-blur-xl",
            "border border-foreground/10",
            "shadow-[0_10px_30px_-20px_rgba(0,0,0,0.55)]",
            reducedMotion ? "" : "transition-all duration-300 ease-out"
          )}
          style={indicatorStyle}
        />

        {/* subtle top highlight */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgba(255,255,255,0.10),transparent_45%)] dark:bg-[linear-gradient(to_bottom,rgba(255,255,255,0.06),transparent_45%)]"
        />

        {/* content */}
        <div className="relative z-10 inline-flex items-center gap-1">
          {props.children}
        </div>
      </TabsPrimitive.List>
    </TabsContext.Provider>
  );
});
TabsList.displayName = TabsPrimitive.List.displayName;

const TabsTrigger = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>
>(({ className, children, ...props }, ref) => {
  const ctx = React.useContext(TabsContext);

  return (
    <TabsPrimitive.Trigger
      ref={ref}
      className={cn(
        [
          "group relative inline-flex items-center justify-center whitespace-nowrap",
          "rounded-xl px-4 py-2 text-sm font-semibold",
          "transition-all duration-200 ease-out",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          "disabled:pointer-events-none disabled:opacity-50",

          // hover feel
          "hover:-translate-y-[1px] hover:text-foreground",
          "data-[state=active]:text-foreground",
          "data-[state=inactive]:text-muted-foreground",

          "motion-reduce:transition-none motion-reduce:hover:transform-none",
        ].join(" "),
        className
      )}
      onPointerEnter={(e) => {
        // nice effect: slide indicator when hovering (optional)
        ctx?.setIndicatorFromEl(e.currentTarget);
        props.onPointerEnter?.(e);
      }}
      onFocus={(e) => {
        ctx?.setIndicatorFromEl(e.currentTarget);
        props.onFocus?.(e);
      }}
      onClick={(e) => {
        // Radix will update active; set indicator immediately for crispness
        ctx?.setIndicatorFromEl(e.currentTarget);
        props.onClick?.(e);
      }}
      {...props}
    >
      {/* shimmer on hover */}
      {!ctx?.reducedMotion && (
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-0 rounded-xl opacity-0 transition-opacity duration-200",
            "group-hover:opacity-100",
            "before:absolute before:inset-0 before:-translate-x-[140%]",
            "before:bg-gradient-to-r before:from-transparent before:via-white/18 before:to-transparent",
            "group-hover:before:animate-[tab_shine_1s_ease-in-out]",
            "dark:before:via-white/10"
          )}
        />
      )}

      <span className="relative z-10">{children}</span>

      <style jsx global>{`
        @keyframes tab_shine {
          0% {
            transform: translateX(-140%);
          }
          100% {
            transform: translateX(140%);
          }
        }
      `}</style>
    </TabsPrimitive.Trigger>
  );
});
TabsTrigger.displayName = TabsPrimitive.Trigger.displayName;

const TabsContent = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Content
    ref={ref}
    className={cn(
      [
        "mt-3",
        "ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        // nice content enter animation
        "data-[state=active]:animate-in data-[state=inactive]:animate-out",
        "data-[state=active]:fade-in-0 data-[state=inactive]:fade-out-0",
        "data-[state=active]:slide-in-from-bottom-2 data-[state=inactive]:slide-out-to-bottom-2",
        "duration-200 ease-out",
        "motion-reduce:transition-none",
      ].join(" "),
      className
    )}
    {...props}
  />
));
TabsContent.displayName = TabsPrimitive.Content.displayName;

export { Tabs, TabsList, TabsTrigger, TabsContent };
