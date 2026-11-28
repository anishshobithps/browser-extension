import { type ComponentProps, lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { LayoutDashboard, Settings2, X } from "lucide-react";
import { toast } from "@ui-sdk/react/toast";
import GridLayout, { useContainerWidth, type Layout } from "react-grid-layout";
import { cn } from "@/lib/cn";
import {
  DASHBOARD_COLS,
  DASHBOARD_MARGIN,
  DASHBOARD_ROW_HEIGHT,
  DEFAULT_LAYOUT,
  addWidget,
  nudge,
  orderByPosition,
  removeWidget,
  resizeItem,
  sameLayout,
  type DashboardItem,
} from "@/lib/dashboard";
import { WIDGETS, isWidgetType, type WidgetType } from "@/lib/widgets";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useSettings } from "@/hooks/use-settings";
import type { Settings } from "@/lib/settings";
import { useEditMode } from "@/components/newtab/edit-mode";
import { WidgetSlot } from "@/components/newtab/widget-slot";
import { WidgetFrame } from "@/components/newtab/widget-frame";
import { Button } from "@ui-sdk/react/button";

const CustomizeBar = lazy(() =>
  import("@/components/newtab/customize-bar").then((m) => ({ default: m.CustomizeBar })),
);

function CustomizeBarSlot(props: ComponentProps<typeof CustomizeBar>) {
  return (
    <Suspense fallback={null}>
      <CustomizeBar {...props} />
    </Suspense>
  );
}

export function Dashboard() {
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const { settings, update } = useSettings();
  const items = settings.dashboard.filter((it) => isWidgetType(it.i));

  if (!isDesktop) return <StackedDashboard items={items} settings={settings} update={update} />;
  return <GridDashboard items={items} settings={settings} update={update} />;
}

/**
 * The add/remove/reset/cancel behavior Customize mode needs, shared between
 * the grid (desktop) and stacked (mobile) dashboards — only drag, resize,
 * and the blueprint are grid-specific. A ref mirrors `settings` so toast
 * "Undo" actions (created once, clicked later) always act on the latest
 * saved layout rather than whatever it was the moment the toast appeared.
 */
function useCustomizeActions(settings: Settings, update: (next: Settings) => void) {
  const { editing, setEditing, announce } = useEditMode();
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const [snapshot, setSnapshot] = useState<DashboardItem[] | null>(null);
  const [barMounted, setBarMounted] = useState(editing);
  const [barVisible, setBarVisible] = useState(false);

  useEffect(() => {
    if (editing) {
      setSnapshot(settingsRef.current.dashboard);
      setBarMounted(true);
      const raf1 = requestAnimationFrame(() => {
        // A second frame so the transition starts from the hidden state
        // instead of the mount and the reveal landing in the same paint.
        requestAnimationFrame(() => setBarVisible(true));
      });
      return () => cancelAnimationFrame(raf1);
    }
    setBarVisible(false);
    const timeout = setTimeout(() => setBarMounted(false), 200);
    return () => clearTimeout(timeout);
  }, [editing]);

  // Esc means Done — unless a sheet/dialog is already open, which gets to
  // handle its own Escape (closing the sheet) before this closes the bar too.
  useEffect(() => {
    if (!editing) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (document.querySelector('[role="dialog"][data-open]')) return;
      setEditing(false);
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [editing, setEditing]);

  const widgetName = (type: string) => (isWidgetType(type) ? WIDGETS[type].name : type);

  const onAdd = useCallback(
    (type: WidgetType) => {
      update({
        ...settingsRef.current,
        dashboard: addWidget(settingsRef.current.dashboard, type, WIDGETS[type].size),
      });
      announce(`${WIDGETS[type].name} added.`);
    },
    [update, announce],
  );

  const onRemove = useCallback(
    (type: string) => {
      const removed = settingsRef.current.dashboard.find((it) => it.i === type);
      update({ ...settingsRef.current, dashboard: removeWidget(settingsRef.current.dashboard, type) });
      const name = widgetName(type);
      announce(`${name} removed.`);
      if (!removed) return;
      toast(`${name} removed.`, {
        action: {
          label: "Undo",
          onAction: () =>
            update({ ...settingsRef.current, dashboard: [...settingsRef.current.dashboard, removed] }),
        },
      });
    },
    [update, announce],
  );

  const onReset = useCallback(() => {
    const previous = settingsRef.current.dashboard;
    update({ ...settingsRef.current, dashboard: DEFAULT_LAYOUT });
    announce("Dashboard layout reset to default.");
    toast("Layout reset to default.", {
      action: {
        label: "Undo",
        onAction: () => update({ ...settingsRef.current, dashboard: previous }),
      },
    });
  }, [update, announce]);

  const onCancel = useCallback(() => {
    if (snapshot) update({ ...settingsRef.current, dashboard: snapshot });
    setEditing(false);
  }, [snapshot, update, setEditing]);

  const onDone = useCallback(() => setEditing(false), [setEditing]);

  return { editing, setEditing, announce, settingsRef, barMounted, barVisible, onAdd, onRemove, onReset, onCancel, onDone };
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
  const { editing, setEditing, announce, settingsRef, barMounted, barVisible, onAdd, onRemove, onReset, onCancel, onDone } =
    useCustomizeActions(settings, update);
  const { width, containerRef, mounted } = useContainerWidth();
  const [liveResize, setLiveResize] = useState<{ id: string; w: number; h: number } | null>(null);

  const placed = new Set(items.map((it) => it.i));
  const orderedItems = orderByPosition(items);
  const rglLayout = orderedItems.map((it) => {
    const size = WIDGETS[it.i as WidgetType].size;
    return { ...it, minW: size.minW, minH: size.minH, maxW: size.maxW, maxH: size.maxH };
  });

  const onLayoutChange = useCallback(
    (layout: Layout) => {
      const next: DashboardItem[] = layout.map((l) => ({ i: l.i, x: l.x, y: l.y, w: l.w, h: l.h }));
      // RGL fires this on mount and on every drag tick, only write real moves.
      if (sameLayout(next, items)) return;
      update({ ...settingsRef.current, dashboard: next });
    },
    [items, update, settingsRef],
  );

  const onNudge = (type: string, dx: number, dy: number) => {
    const next = nudge(settingsRef.current.dashboard, type, dx, dy);
    if (next === settingsRef.current.dashboard) return;
    update({ ...settingsRef.current, dashboard: next });
    const moved = next.find((it) => it.i === type);
    if (moved) {
      announce(`${WIDGETS[type as WidgetType].name} moved to column ${moved.x + 1}, row ${moved.y + 1}.`);
    }
  };

  const onResizeKey = (type: string, dw: number, dh: number) => {
    const size = WIDGETS[type as WidgetType].size;
    const next = resizeItem(settingsRef.current.dashboard, type, dw, dh, size);
    if (next === settingsRef.current.dashboard) return;
    update({ ...settingsRef.current, dashboard: next });
    const resized = next.find((it) => it.i === type);
    if (resized) {
      announce(`${WIDGETS[type as WidgetType].name} resized to ${resized.w} by ${resized.h}.`);
    }
  };

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative mx-auto w-full max-w-dashboard",
        // Room for the floating toolbar so the last row stays reachable.
        editing && "dashboard-editing pb-28",
      )}
    >
      <DashboardBlueprint />

      {items.length === 0 && !editing ? (
        <EmptyState onCustomize={() => setEditing(true)} />
      ) : (
        mounted && (
          <GridLayout
            width={width}
            layout={rglLayout}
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
            onResize={(_layout, _oldItem, newItem) =>
              newItem && setLiveResize({ id: newItem.i, w: newItem.w, h: newItem.h })
            }
            onResizeStop={() => setLiveResize(null)}
            className="relative z-10"
          >
            {orderedItems.map((it) => {
              return (
                <div key={it.i}>
                  {/* `inert` (not just `pointer-events-none`) while editing:
                      the widget's own links and buttons must not be reachable
                      by Tab or activatable by Enter while its frame is what's
                      supposed to have focus. */}
                  <div className={cn("h-full", editing && "select-none")} inert={editing}>
                    <WidgetSlot type={it.i as WidgetType} />
                  </div>
                  {editing && (
                    <WidgetFrame
                      type={it.i as WidgetType}
                      onRemove={() => onRemove(it.i)}
                      onNudge={(dx, dy) => onNudge(it.i, dx, dy)}
                      onResizeKey={(dw, dh) => onResizeKey(it.i, dw, dh)}
                      resizeReadout={liveResize?.id === it.i ? liveResize : null}
                    />
                  )}
                </div>
              );
            })}
          </GridLayout>
        )
      )}

      {barMounted && (
        <CustomizeBarSlot
          placed={placed}
          onAdd={onAdd}
          onRemove={onRemove}
          onReset={onReset}
          onCancel={onCancel}
          onDone={onDone}
          visible={barVisible}
        />
      )}
    </div>
  );
}

/** A faint 12-column canvas behind the grid, visible only while arranging —
 *  the same columns RGL itself positions against, so "drag to column 4"
 *  is something you can actually see rather than infer. Pure CSS: the fade
 *  keys off the `.dashboard-editing` class already toggled on the container,
 *  no extra render state needed. */
function DashboardBlueprint() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 grid grid-cols-12 gap-3 opacity-0 transition-opacity duration-200 ease-out [.dashboard-editing_&]:opacity-100"
    >
      {Array.from({ length: DASHBOARD_COLS }).map((_, i) => (
        <div key={i} className="rounded-lg bg-brand/[0.05]" />
      ))}
    </div>
  );
}

/** Below the desktop breakpoint the grid doesn't render — no drag, no
 *  resize, no blueprint — but Customize still works for what makes sense at
 *  any width: adding, removing, and configuring widgets, stacked in the same
 *  order they'd read in on the grid. */
function StackedDashboard({
  items,
  settings,
  update,
}: {
  items: DashboardItem[];
  settings: Settings;
  update: (next: Settings) => void;
}) {
  const { editing, setEditing, onAdd, onRemove, onReset, onCancel, onDone, barMounted, barVisible } =
    useCustomizeActions(settings, update);
  const { configure } = useEditMode();
  const ordered = orderByPosition(items);
  const unit = DASHBOARD_ROW_HEIGHT + DASHBOARD_MARGIN[1];
  const placed = new Set(items.map((it) => it.i));

  if (ordered.length === 0 && !editing) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
        <LayoutDashboard className="size-8 text-muted-foreground/40" />
        <p className="max-w-xs text-balance text-sm text-muted-foreground">
          Your dashboard is empty. Add widgets to get started.
        </p>
        <Button onClick={() => setEditing(true)}>
          <LayoutDashboard /> Add widgets
        </Button>
      </div>
    );
  }

  return (
    <div className={cn("mx-auto flex w-full max-w-3xl flex-col gap-3", editing && "pb-28")}>
      {ordered.length === 0 && (
        <p className="px-6 py-10 text-center text-balance text-sm text-muted-foreground">
          No widgets yet. Add one from the bar below.
        </p>
      )}
      {ordered.map((it) => {
        const def = WIDGETS[it.i as WidgetType];
        return (
          <div key={it.i} className="relative" style={{ height: it.h * unit }}>
            <div className={cn("h-full", editing && "select-none")} inert={editing}>
              <WidgetSlot type={it.i as WidgetType} />
            </div>
            {editing && (
              <>
                <div className="pointer-events-none absolute inset-0 rounded-xl bg-brand/[0.04] ring-2 ring-brand/40" />
                <div className="no-drag absolute top-1.5 right-1.5 z-10 flex items-center gap-1">
                  {def.settings && (
                    <Button
                      data-size="xs"
                      className="bg-background"
                      onClick={() => configure(it.i as WidgetType)}
                      aria-label={`Configure ${def.name}`}
                    >
                      <Settings2 />
                    </Button>
                  )}
                  <Button
                    data-size="xs"
                    className="bg-background text-muted-foreground hover:text-destructive"
                    onClick={() => onRemove(it.i)}
                    aria-label={`Remove ${def.name}`}
                  >
                    <X />
                  </Button>
                </div>
              </>
            )}
          </div>
        );
      })}

      {barMounted && (
        <CustomizeBarSlot
          placed={placed}
          onAdd={onAdd}
          onRemove={onRemove}
          onReset={onReset}
          onCancel={onCancel}
          onDone={onDone}
          visible={barVisible}
          narrow
        />
      )}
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
      <Button data-variant="solid" onClick={onCustomize}>
        <LayoutDashboard /> Add widgets
      </Button>
    </div>
  );
}
