import { useState } from "react";
import { Check, Plus } from "lucide-react";
import { WIDGETS, WIDGET_TYPES, type WidgetType } from "@/lib/widgets";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

/** Catalog of widgets not yet on the dashboard, opened from the arrange toolbar. */
export function AddWidgetSheet({
  placed,
  onAdd,
}: {
  placed: Set<string>;
  onAdd: (type: WidgetType) => void;
}) {
  const [open, setOpen] = useState(false);
  const available = WIDGET_TYPES.filter((type) => !placed.has(type));

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button size="sm" variant="outline" className="no-drag">
          <Plus /> Add widget
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-full gap-0 sm:max-w-sm">
        <SheetHeader className="border-b">
          <SheetTitle className="font-display tracking-tight">
            Add a widget
          </SheetTitle>
          <SheetDescription>
            Drop another panel onto your dashboard, then drag and resize it.
          </SheetDescription>
        </SheetHeader>

        <div className="min-h-0 flex-1 overflow-y-auto p-3">
          {available.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
              <Check className="size-8 text-muted-foreground/40" />
              <p className="text-balance text-sm text-muted-foreground">
                Every widget is already on your dashboard.
              </p>
            </div>
          ) : (
            <ul className="grid gap-2">
              {available.map((type) => {
                const def = WIDGETS[type];
                const Icon = def.icon;
                return (
                  <li key={type}>
                    <button
                      type="button"
                      onClick={() => {
                        onAdd(type);
                        setOpen(false);
                      }}
                      className="group flex w-full items-center gap-3 rounded-lg border p-3 text-left transition-colors hover:bg-accent"
                    >
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-md border bg-muted/50 text-muted-foreground group-hover:text-brand-text [&_svg]:size-4">
                        <Icon />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-display text-sm font-semibold tracking-tight">
                          {def.name}
                        </span>
                        <span className="mt-0.5 block text-balance text-xs text-muted-foreground">
                          {def.description}
                        </span>
                      </span>
                      <Plus className="size-4 shrink-0 text-muted-foreground" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
