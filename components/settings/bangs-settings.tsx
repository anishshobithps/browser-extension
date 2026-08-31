import { type FormEvent, useState } from "react";
import { Plus, RotateCcw, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { DEFAULT_BANGS } from "@/lib/settings";
import { useSettings } from "@/hooks/use-settings";
import {
  SettingsEmpty,
  SettingsPage,
  SettingsSection,
} from "@/components/settings/section";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function BangsSettings() {
  const { settings, update } = useSettings();
  const [prefix, setPrefix] = useState("");
  const [label, setLabel] = useState("");
  const [url, setUrl] = useState("");

  const add = (e: FormEvent) => {
    e.preventDefault();
    const p = prefix.trim().toLowerCase();
    if (!p || /\s/.test(p)) return toast.error("Prefix must be a single word.");
    if (!label.trim()) return toast.error("Add a label.");
    if (!url.includes("%s"))
      return toast.error("URL must contain %s where the query goes.");
    if (settings.bangs.some((b) => b.prefix.toLowerCase() === p))
      return toast.error(`Bang “${p}” already exists.`);

    update({
      ...settings,
      bangs: [
        ...settings.bangs,
        { prefix: p, label: label.trim(), url: url.trim() },
      ],
    });
    setPrefix("");
    setLabel("");
    setUrl("");
    toast.success(`Added “${p}” bang.`);
  };

  const remove = (p: string) => {
    update({ ...settings, bangs: settings.bangs.filter((b) => b.prefix !== p) });
    toast(`Removed “${p}”.`);
  };

  const reset = () => {
    update({ ...settings, bangs: DEFAULT_BANGS });
    toast.success("Bangs reset to defaults.");
  };

  const count = settings.bangs.length;

  return (
    <SettingsPage
      title="Search Bangs"
      description={
        <>
          Type a prefix followed by a space in the search bar to jump straight to
          a site. Use{" "}
          <code className="rounded bg-muted px-1 font-mono text-xs">%s</code>{" "}
          where the query should go.
        </>
      }
    >
      <SettingsSection
        title="Your bangs"
        description={
          <>
            <span className="font-mono tabular-nums">{count}</span>{" "}
            {count === 1 ? "shortcut" : "shortcuts"}
          </>
        }
        action={
          <Button variant="outline" size="sm" onClick={reset}>
            <RotateCcw /> Reset to defaults
          </Button>
        }
      >
        {count === 0 ? (
          <SettingsEmpty icon={<Search />}>
            No bangs yet. Add one below, or reset to the defaults.
          </SettingsEmpty>
        ) : (
          <div className="max-h-80 overflow-y-auto overscroll-contain border-y border-border">
            <ul className="divide-y divide-border">
              {settings.bangs.map((b) => (
              <li key={b.prefix} className="flex items-center gap-3 py-3">
                <Badge variant="secondary" className="shrink-0 font-mono">
                  {b.prefix}
                </Badge>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-foreground">
                    {b.label}
                  </p>
                  <p className="truncate font-mono text-xs text-muted-foreground">
                    {b.url}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  className="shrink-0 text-muted-foreground hover:text-destructive"
                  onClick={() => remove(b.prefix)}
                  aria-label={`Remove ${b.prefix}`}
                >
                  <Trash2 />
                </Button>
              </li>
              ))}
            </ul>
          </div>
        )}
      </SettingsSection>

      <SettingsSection title="Add a bang">
        <form onSubmit={add} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-[140px_1fr]">
            <div className="space-y-1.5">
              <Label htmlFor="bang-prefix">Prefix</Label>
              <Input
                id="bang-prefix"
                value={prefix}
                onChange={(e) => setPrefix(e.target.value)}
                placeholder="gh"
                className="font-mono"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="bang-label">Label</Label>
              <Input
                id="bang-label"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="GitHub"
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="bang-url">URL template</Label>
              <Input
                id="bang-url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://ui.shadcn.com/search?q=%s"
                className="font-mono"
              />
            </div>
          </div>
          <div className="flex justify-end">
            <Button type="submit" size="sm">
              <Plus /> Add bang
            </Button>
          </div>
        </form>
      </SettingsSection>
    </SettingsPage>
  );
}
