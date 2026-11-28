import { Suspense } from "react";
import { RotateCcw } from "lucide-react";
import { toast } from "@ui-sdk/react/toast";
import {
  DEFAULT_LAYOUT,
  addWidget,
  hasWidget,
  removeWidget,
} from "@/lib/dashboard";
import { WIDGET_CATEGORIES, WIDGETS, WIDGET_TYPES, type WidgetType } from "@/lib/widgets";
import { useSettings } from "@/hooks/use-settings";
import { SettingsPage, SettingsSection } from "@/components/settings/section";
import { Skeleton } from "@/components/shared/skeleton";
import { Button } from "@ui-sdk/react/button";
import { Switch, SwitchThumb } from "@ui-sdk/react/switch";

/**
 * One row per widget, grouped the same way the new-tab widget picker groups
 * them — a widget's configuration lives directly under its own row, so
 * there's one place to both enable a widget and set it up, instead of a
 * separate sidebar entry per configurable widget.
 */
export function WidgetsSettings() {
  const { settings, update } = useSettings();
  const active = WIDGET_TYPES.filter((t) => hasWidget(settings.dashboard, t)).length;

  const toggle = (type: WidgetType) => {
    const on = hasWidget(settings.dashboard, type);
    const dashboard = on
      ? removeWidget(settings.dashboard, type)
      : addWidget(settings.dashboard, type, WIDGETS[type].size);
    update({ ...settings, dashboard });
  };

  const reset = () => {
    update({ ...settings, dashboard: DEFAULT_LAYOUT });
    toast.success("Dashboard layout reset to default.");
  };

  return (
    <SettingsPage
      title="Widgets"
      description={
        <>
          Choose which widgets appear on your new tab. To move or resize them,
          open a new tab and click{" "}
          <span className="font-medium text-foreground">Customize</span>.
        </>
      }
    >
      <SettingsSection
        title="Available widgets"
        description={
          <>
            <span className="font-mono tabular-nums">{active}</span> of{" "}
            <span className="font-mono tabular-nums">{WIDGET_TYPES.length}</span>{" "}
            shown on your dashboard
          </>
        }
        action={
          <Button onClick={reset}>
            <RotateCcw /> Reset layout
          </Button>
        }
      >
        <div className="space-y-6">
          {WIDGET_CATEGORIES.map(({ id, label }) => {
            const types = WIDGET_TYPES.filter((t) => WIDGETS[t].category === id);
            if (types.length === 0) return null;
            return (
              <div key={id}>
                <h3 className="mb-1.5 px-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  {label}
                </h3>
                <ul className="divide-y divide-border border-y border-border">
                  {types.map((type) => {
                    const def = WIDGETS[type];
                    const Icon = def.icon;
                    const on = hasWidget(settings.dashboard, type);
                    const switchId = `widget-${type}`;
                    return (
                      <li key={type}>
                        <div className="flex items-center gap-4 py-4">
                          <span className="flex size-9 shrink-0 items-center justify-center rounded-md border bg-muted/40 text-muted-foreground [&_svg]:size-4">
                            <Icon />
                          </span>
                          <label htmlFor={switchId} className="min-w-0 flex-1 cursor-pointer">
                            <span className="block text-sm font-medium text-foreground">
                              {def.name}
                            </span>
                            <span className="block text-sm text-muted-foreground text-balance">
                              {def.description}
                            </span>
                          </label>
                          <Switch
                            id={switchId}
                            checked={on}
                            onCheckedChange={() => toggle(type)}
                            aria-label={`Show ${def.name} on new tab`}
                          >
                            <SwitchThumb />
                          </Switch>
                        </div>
                        {on && def.settings && (
                          <div className="pb-5 ps-13">
                            <Suspense fallback={<Skeleton className="h-32" />}>
                              <def.settings />
                            </Suspense>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
      </SettingsSection>
    </SettingsPage>
  );
}
