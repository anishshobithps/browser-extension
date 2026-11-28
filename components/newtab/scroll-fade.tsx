import type { ReactNode } from "react";
import {
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from "@ui-sdk/react/scroll-area";
import { cn } from "@/lib/cn";

const FADE =
  "pointer-events-none absolute inset-x-0 from-card to-transparent transition-opacity duration-150 ease-out";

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
    <ScrollArea
      className={cn("group/scroll min-h-0 flex-1 rounded-none border-0", className)}
    >
      <ScrollAreaViewport>
        <ScrollAreaContent className={cn("!min-w-0 p-0 py-1.5", viewportClassName)}>
          {children}
        </ScrollAreaContent>
      </ScrollAreaViewport>
      <div
        aria-hidden
        className={cn(FADE, "top-0 h-4 bg-gradient-to-b group-data-at-y-start/scroll:opacity-0")}
      />
      <div
        aria-hidden
        className={cn(FADE, "bottom-0 h-8 bg-gradient-to-t group-data-at-y-end/scroll:opacity-0")}
      />
      <ScrollAreaScrollbar orientation="vertical">
        <ScrollAreaThumb />
      </ScrollAreaScrollbar>
    </ScrollArea>
  );
}
