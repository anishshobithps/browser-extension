import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { ScrollArea } from "@/components/ui/scroll-area";

/** Fades the content edges into the card surface — but only the edges that
 *  actually hide something. A top fade with nothing scrolled above it, or a
 *  bottom fade past the last row, reads as a rendering glitch, not a hint. */
export function ScrollFade({
  children,
  className,
  viewportClassName,
}: {
  children: ReactNode;
  className?: string;
  viewportClassName?: string;
}) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [atTop, setAtTop] = useState(true);
  const [atBottom, setAtBottom] = useState(true);

  const measure = useCallback(() => {
    const el = viewportRef.current;
    if (!el) return;
    setAtTop(el.scrollTop <= 1);
    setAtBottom(el.scrollTop + el.clientHeight >= el.scrollHeight - 1);
  }, []);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    measure();
    el.addEventListener("scroll", measure, { passive: true });
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", measure);
      ro.disconnect();
    };
  }, [measure]);

  return (
    <div className={cn("relative min-h-0 flex-1", className)}>
      <ScrollArea className="h-full" viewportRef={viewportRef}>
        <div className={cn("py-1.5", viewportClassName)}>{children}</div>
      </ScrollArea>
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-x-0 top-0 h-4 bg-gradient-to-b from-card to-transparent transition-opacity duration-150 ease-out",
          atTop ? "opacity-0" : "opacity-100",
        )}
      />
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-card to-transparent transition-opacity duration-150 ease-out",
          atBottom ? "opacity-0" : "opacity-100",
        )}
      />
    </div>
  );
}
