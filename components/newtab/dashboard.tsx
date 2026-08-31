import { useCallback } from "react";
import { Check, LayoutDashboard, RotateCcw, X } from "lucide-react";
import GridLayout, { useContainerWidth, type Layout } from "react-grid-layout";
import { cn } from "@/lib/cn";
import {
  DASHBOARD_COLS,
  DASHBOARD_MARGIN,
  DASHBOARD_ROW_HEIGHT,
  DEFAULT_LAYOUT,
  addWidget,
  removeWidget,
  sameLayout,
  type DashboardItem,
} from "@/lib/dashboard";
import { WIDGETS, isWidgetType, type WidgetType } from "@/lib/widgets";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useSettings } from "@/hooks/use-settings";
import type { Settings } from "@/lib/settings";
import { useEditMode } from "@/components/newtab/edit-mode";
import { AddWidgetSheet } from "@/components/newtab/add-widget";
import { Button } from "@/components/ui/button";

export function Dashboard() {
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const { settings, update } = useSettings();
  const items = settings.dashboard.filter((it) => isWidgetType(it.i));

  if (!isDesktop) return <StackedDashboard items={items} />;
  return <GridDashboard items={items} settings={settings} update={update} />;
}

function GridDashboard({
  items,
  settings,
  update,
}: {
  items: DashboardItem[];
  settings: Settings;
  update: (next: Settings) => void;
}) {
  const { editing, setEditing } = useEditMode();
  const { width, containerRef, mounted } = useContainerWidth();
  const placed = new Set(items.map((it) => it.i));

  const onLayoutChange = useCallback(
    (layout: Layout) => {
      const next: DashboardItem[] = layout.map((l) => ({
        i: l.i,
        x: l.x,
        y: l.y,
        w: l.w,
        h: l.h,
        minW: l.minW,
        minH: l.minH,
      }));
      // RGL fires this on mount and on every drag tick, only write real moves.
      if (sameLayout(next, items)) return;
      update({ ...settings, dashboard: next });
    },
    [items, settings, update],
  );

  const onAdd = (type: WidgetType) =>
    update({
      ...settings,
      dashboard: addWidget(settings.dashboard, type, WIDGETS[type].default),
    });
  const onRemove = (type: string) =>
    update({ ...settings, dashboard: removeWidget(settings.dashboard, type) });
  const onReset = () => update({ ...settings, dashboard: DEFAULT_LAYOUT });

  return (
    <div
      ref={containerRef}
      className={cn(
        "w-full",
        // Room for the floating toolbar so the last row stays reachable.
        editing && "dashboard-editing pb-24",
      )}
    >
      {items.length === 0 && !editing ? (
        <EmptyState onCustomize={() => setEditing(true)} />
      ) : (
        mounted && (
          <GridLayout
            width={width}
            layout={items}
            gridConfig={{
              cols: DASHBOARD_COLS,
              rowHeight: DASHBOARD_ROW_HEIGHT,
              margin: DASHBOARD_MARGIN,
              containerPadding: [0, 0],
              maxRows: Infinity,
            }}
            dragConfig={{ enabled: editing, cancel: ".no-drag" }}
            resizeConfig={{ enabled: editing, handles: ["se"] }}
            onLayoutChange={onLayoutChange}
          >
            {items.map((it) => {
              const def = WIDGETS[it.i as WidgetType];
              const Widget = def.component;
              return (
                <div key={it.i}>
                  <Widget
                    className={cn("h-full", editing && "pointer-events-none select-none")}
                  />
                  {editing && (
                    <>
                      {/* Purely visual while arranging: the widget beneath is
                          made non-interactive so drags land on the grid item and
                          resizes land on RGL's own corner handle. */}
                      <div className="pointer-events-none absolute inset-0 rounded-xl bg-brand/[0.04] ring-2 ring-brand/40" />
                      <Button
                        type="button"
                        variant="outline"
                        size="icon-xs"
                        className="no-drag absolute top-1.5 right-1.5 z-10 bg-background text-muted-foreground hover:text-destructive"
                        aria-label={`Remove ${def.name}`}
                        onClick={() => onRemove(it.i)}
                      >
                        <X />
                      </Button>
                    </>
                  )}
                </div>
              );
            })}
          </GridLayout>
        )
      )}

      {editing && (
        <div className="pointer-events-none fixed inset-x-0 bottom-5 z-50 flex justify-center px-4">
          <div className="pointer-events-auto flex items-center gap-1.5 rounded-full border bg-background/90 p-1.5 pl-3.5 shadow-lg backdrop-blur">
            <span className="pr-1 font-display text-xs font-medium text-muted-foreground">
              Arranging
            </span>
            <AddWidgetSheet placed={placed} onAdd={onAdd} />
            <Button size="sm" variant="ghost" className="no-drag" onClick={onReset}>
              <RotateCcw /> Reset
            </Button>
            <Button size="sm" className="no-drag" onClick={() => setEditing(false)}>
              <Check /> Done
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

/** Below the desktop breakpoint the grid is not editable, widgets stack in
 *  layout order, each keeping its grid height so the rhythm carries over. */
function StackedDashboard({ items }: { items: DashboardItem[] }) {
  const ordered = [...items].sort((a, b) => a.y - b.y || a.x - b.x);
  const unit = DASHBOARD_ROW_HEIGHT + DASHBOARD_MARGIN[1];

  if (ordered.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
        <LayoutDashboard className="size-8 text-muted-foreground/40" />
        <p className="max-w-xs text-balance text-sm text-muted-foreground">
          No widgets yet. Open this page on a larger screen to customize your
          dashboard.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-3">
      {ordered.map((it) => {
        const def = WIDGETS[it.i as WidgetType];
        const Widget = def.component;
        return (
          <div key={it.i} style={{ height: it.h * unit }}>
            <Widget className="h-full" />
          </div>
        );
      })}
    </div>
  );
}

function EmptyState({ onCustomize }: { onCustomize: () => void }) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
      <LayoutDashboard className="size-10 text-muted-foreground/40" />
      <div className="space-y-1.5">
        <h2 className="font-display text-lg font-semibold tracking-tight">
          Build your new tab
        </h2>
        <p className="mx-auto max-w-sm text-balance text-sm text-muted-foreground">
          Your dashboard is empty. Add widgets and arrange them however you like.
        </p>
      </div>
      <Button size="sm" onClick={onCustomize}>
        <LayoutDashboard /> Add widgets
      </Button>
    </div>
  );
}
