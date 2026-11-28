import { SOURCES } from "@/lib/news";
import { NEWS_ORIGINS, requestAccess } from "@/lib/permissions";
import { useSettings } from "@/hooks/use-settings";
import { SettingsSection } from "@/components/settings/section";
import { Checkbox, CheckboxIndicator } from "@ui-sdk/react/checkbox";

/** Which sources the News widget fetches. Content-only (no page title) so it
 *  can sit inside the Widgets settings row or the new-tab configure sheet. */
export function NewsSourcesConfig() {
  const { settings, update } = useSettings();
  const active = settings.newsSources.length;

  const toggle = (id: (typeof SOURCES)[number]["id"]) => {
    const on = settings.newsSources.includes(id);
    if (!on) void requestAccess(NEWS_ORIGINS[id]);
    const newsSources = on
      ? settings.newsSources.filter((s) => s !== id)
      : [...settings.newsSources, id];
    update({ ...settings, newsSources });
  };

  return (
    <SettingsSection
      title="Sources"
      description={
        <>
          <span className="font-mono tabular-nums">{active}</span> of{" "}
          <span className="font-mono tabular-nums">{SOURCES.length}</span> feeding
          your News widget
        </>
      }
    >
      <ul className="divide-y divide-border border-y border-border">
        {SOURCES.map((source) => {
          const Icon = source.icon;
          const on = settings.newsSources.includes(source.id);
          return (
            <li key={source.id}>
              <label className="flex cursor-pointer items-center gap-4 py-3 transition-colors hover:bg-accent/20">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-md border bg-muted/40 text-muted-foreground [&_svg]:size-4">
                  <Icon />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-foreground">
                    {source.name}
                  </span>
                </span>
                <Checkbox
                  checked={on}
                  onCheckedChange={() => toggle(source.id)}
                  aria-label={source.name}
                >
                  <CheckboxIndicator />
                </Checkbox>
              </label>
            </li>
          );
        })}
      </ul>
    </SettingsSection>
  );
}
