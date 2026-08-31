import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { ScrollArea } from "@/components/ui/scroll-area";

export function ScrollFade({
  children,
  className,
  viewportClassName,
}: {
  children: ReactNode;
  className?: string;
  viewportClassName?: string;
}) {
  return (
    <div className={cn("relative min-h-0 flex-1", className)}>
      <ScrollArea className="h-full">
        <div className={cn("py-1.5", viewportClassName)}>{children}</div>
      </ScrollArea>
      <div className="pointer-events-none absolute inset-x-0 top-0 h-4 bg-gradient-to-b from-background to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-background to-transparent" />
    </div>
  );
}
