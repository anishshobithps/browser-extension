import { type FormEvent, useState } from "react";
import { Link2, Plus, RotateCcw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { DEFAULT_QUICK_LINKS } from "@/lib/settings";
import { useSettings } from "@/hooks/use-settings";
import { LinkIcon } from "@/components/shared/link-icons";
import {
  SettingsEmpty,
  SettingsPage,
  SettingsSection,
} from "@/components/settings/section";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function normalizeUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const withProtocol = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
  try {
    return new URL(withProtocol).toString();
  } catch {
    return null;
  }
}

export function QuickLinksSettings() {
  const { settings, update } = useSettings();
  const [label, setLabel] = useState("");
  const [url, setUrl] = useState("");

  const add = (e: FormEvent) => {
    e.preventDefault();
    const trimmedLabel = label.trim();
    if (!trimmedLabel) return toast.error("Add a label.");
    const normalized = normalizeUrl(url);
    if (!normalized) return toast.error("Enter a valid URL.");

    update({
      ...settings,
      quickLinks: [
        ...settings.quickLinks,
        { id: crypto.randomUUID(), label: trimmedLabel, url: normalized },
      ],
    });
    setLabel("");
    setUrl("");
    toast.success(`Added “${trimmedLabel}”.`);
  };

  const remove = (id: string, name: string) => {
    update({
      ...settings,
      quickLinks: settings.quickLinks.filter((l) => l.id !== id),
    });
    toast(`Removed “${name}”.`);
  };

  const reset = () => {
    update({ ...settings, quickLinks: DEFAULT_QUICK_LINKS });
    toast.success("Quick links reset to defaults.");
  };

  const count = settings.quickLinks.length;

  return (
    <SettingsPage
      title="Quick Links"
      description="Shortcuts shown in the Quick Links widget on your new tab. Known sites get their brand icon automatically. Everything else shows a monogram."
    >
      <SettingsSection
        title="Your links"
        description={
          <>
            <span className="font-mono tabular-nums">{count}</span>{" "}
            {count === 1 ? "link" : "links"}
          </>
        }
        action={
          <Button variant="outline" size="sm" onClick={reset}>
            <RotateCcw /> Reset to defaults
          </Button>
        }
      >
        {count === 0 ? (
          <SettingsEmpty icon={<Link2 />}>
            No links yet. Add one below, or reset to the defaults.
          </SettingsEmpty>
        ) : (
          <div className="max-h-80 overflow-y-auto overscroll-contain border-y border-border">
            <ul className="divide-y divide-border">
              {settings.quickLinks.map((link) => (
                <li key={link.id} className="flex items-center gap-3 py-3">
                  <LinkIcon
                    url={link.url}
                    label={link.label}
                    className="size-5 shrink-0 text-foreground/80"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-foreground">
                      {link.label}
                    </p>
                    <p className="truncate font-mono text-xs text-muted-foreground">
                      {link.url}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    className="shrink-0 text-muted-foreground hover:text-destructive"
                    onClick={() => remove(link.id, link.label)}
                    aria-label={`Remove ${link.label}`}
                  >
                    <Trash2 />
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </SettingsSection>

      <SettingsSection title="Add a link">
        <form onSubmit={add} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-[180px_1fr]">
            <div className="space-y-1.5">
              <Label htmlFor="link-label">Label</Label>
              <Input
                id="link-label"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="GitHub"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="link-url">URL</Label>
              <Input
                id="link-url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://github.com"
                className="font-mono"
              />
            </div>
          </div>
          <div className="flex justify-end">
            <Button type="submit" size="sm">
              <Plus /> Add link
            </Button>
          </div>
        </form>
      </SettingsSection>
    </SettingsPage>
  );
}
