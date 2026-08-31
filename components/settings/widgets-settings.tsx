import { RotateCcw } from "lucide-react";
import { toast } from "sonner";
import {
  DEFAULT_LAYOUT,
  addWidget,
  hasWidget,
  removeWidget,
} from "@/lib/dashboard";
import { WIDGETS, WIDGET_TYPES, type WidgetType } from "@/lib/widgets";
import { useSettings } from "@/hooks/use-settings";
import { SettingsPage, SettingsSection } from "@/components/settings/section";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

export function WidgetsSettings() {
  const { settings, update } = useSettings();
  const active = WIDGET_TYPES.filter((t) =>
    hasWidget(settings.dashboard, t),
  ).length;

  const toggle = (type: WidgetType) => {
    const on = hasWidget(settings.dashboard, type);
    const dashboard = on
      ? removeWidget(settings.dashboard, type)
      : addWidget(settings.dashboard, type, WIDGETS[type].default);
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
          <Button variant="outline" size="sm" onClick={reset}>
            <RotateCcw /> Reset layout
          </Button>
        }
      >
        <ul className="divide-y divide-border border-y border-border">
          {WIDGET_TYPES.map((type) => {
            const def = WIDGETS[type];
            const Icon = def.icon;
            const on = hasWidget(settings.dashboard, type);
            return (
              <li key={type}>
                <label className="flex cursor-pointer items-center gap-4 py-4 transition-colors hover:bg-accent/20">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-md border bg-muted/40 text-muted-foreground [&_svg]:size-4">
                    <Icon />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-foreground">
                      {def.name}
                    </span>
                    <span className="block text-sm text-muted-foreground text-balance">
                      {def.description}
                    </span>
                  </span>
                  <Checkbox
                    checked={on}
                    onCheckedChange={() => toggle(type)}
                    aria-label={`Toggle ${def.name}`}
                  />
                </label>
              </li>
            );
          })}
        </ul>
      </SettingsSection>
    </SettingsPage>
  );
}
