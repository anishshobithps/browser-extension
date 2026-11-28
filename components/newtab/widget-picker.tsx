import { useState } from "react";
import { Check, LayoutGrid, Minus, Plus } from "lucide-react";
import { cn } from "@/lib/cn";
import { WIDGETS, WIDGET_CATEGORIES, WIDGET_TYPES, type WidgetType } from "@/lib/widgets";
import { Button } from "@ui-sdk/react/button";
import { Drawer, DrawerTrigger } from "@ui-sdk/react/drawer";
import { SidePanel } from "@/components/shared/side-panel";

/**
 * The full widget catalog — every widget, grouped by category, each already
 * either on the dashboard (Remove) or not (Add). Opened from the arrange
 * toolbar, so this is the one place a user sees the whole set at once.
 */
export function WidgetPicker({
  placed,
  onAdd,
  onRemove,
}: {
  placed: Set<string>;
  onAdd: (type: WidgetType) => void;
  onRemove: (type: string) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Drawer side="end" open={open} onOpenChange={setOpen}>
      <DrawerTrigger className="no-drag">
        <LayoutGrid aria-hidden="true" /> Widgets
      </DrawerTrigger>
      <SidePanel
        title="Widgets"
        description={
          <>
            <span className="font-mono tabular-nums">{placed.size}</span> of{" "}
            <span className="font-mono tabular-nums">{WIDGET_TYPES.length}</span> on
            your dashboard.
          </>
        }
      >
        <div className="p-3">
          <div className="space-y-6">
            {WIDGET_CATEGORIES.map(({ id, label }) => {
              const types = WIDGET_TYPES.filter((t) => WIDGETS[t].category === id);
              if (types.length === 0) return null;
              return (
                <div key={id}>
                  <h3 className="mb-2 px-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    {label}
                  </h3>
                  <ul className="grid gap-2">
                    {types.map((type) => {
                      const def = WIDGETS[type];
                      const Icon = def.icon;
                      const on = placed.has(type);
                      return (
                        <li key={type}>
                          <div
                            className="group flex w-full items-center gap-3 rounded-lg border p-3 text-start transition-colors duration-150 ease-out hover:bg-accent/50"
                          >
                            <span
                              className={cn(
                                "flex size-9 shrink-0 items-center justify-center rounded-md border text-muted-foreground [&_svg]:size-4",
                                on ? "border-brand/30 bg-brand/10 text-brand-text" : "bg-muted/50",
                              )}
                            >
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
                            {on ? (
                              <Button
                                data-variant="ghost"
                                className="shrink-0 text-muted-foreground hover:text-destructive"
                                onClick={() => onRemove(type)}
                              >
                                <Minus /> Remove
                              </Button>
                            ) : (
                              <Button
                                className="shrink-0"
                                onClick={() => onAdd(type)}
                              >
                                <Plus /> Add
                              </Button>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>

          {placed.size === WIDGET_TYPES.length && (
            <p className="mt-6 flex items-center justify-center gap-1.5 text-balance text-center text-xs text-muted-foreground">
              <Check className="size-3.5" /> Every widget is on your dashboard.
            </p>
          )}
        </div>
      </SidePanel>
    </Drawer>
  );
}
