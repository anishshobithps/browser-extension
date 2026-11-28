import type { ReactNode } from "react";
import { X } from "lucide-react";
import {
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
} from "@ui-sdk/react/drawer";
import { cn } from "@/lib/cn";

export function SidePanel({
  title,
  description,
  footer,
  children,
  className,
}: {
  title: ReactNode;
  description: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <>
      <DrawerBackdrop />
      <DrawerContent
        className={cn(
          "gap-0 bg-background p-0 data-[side=left]:h-full data-[side=left]:max-h-none data-[side=left]:w-[min(24rem,100vw)] data-[side=right]:h-full data-[side=right]:max-h-none data-[side=right]:w-[min(24rem,100vw)]",
          className,
        )}
      >
        <header className="flex shrink-0 flex-col gap-1 border-b p-4 pe-12">
          <DrawerTitle className="font-display text-base font-semibold tracking-tight">
            {title}
          </DrawerTitle>
          <DrawerDescription className="text-sm text-muted-foreground">
            {description}
          </DrawerDescription>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
        {footer && (
          <footer className="flex shrink-0 justify-between gap-2 border-t p-4">
            {footer}
          </footer>
        )}
        <DrawerClose
          aria-label="Close"
          data-variant="ghost"
          data-size="xs"
          className="absolute end-3 top-3"
        >
          <X aria-hidden="true" />
        </DrawerClose>
      </DrawerContent>
    </>
  );
}
