import { type FormEvent, useRef, useState } from "react";
import { Link2, Plus, RotateCcw, Trash2 } from "lucide-react";
import { toast } from "@ui-sdk/react/toast";
import { DEFAULT_QUICK_LINKS } from "@/lib/settings";
import { useSettings } from "@/hooks/use-settings";
import { LinkIcon } from "@/components/shared/link-icons";
import { SettingsEmpty, SettingsSection } from "@/components/settings/section";
import { Button } from "@ui-sdk/react/button";
import { Field, FieldError, FieldLabel } from "@ui-sdk/react/field";
import { Input } from "@ui-sdk/react/input";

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

/** The Quick links list + add form. Content-only (no page title) so it can
 *  sit inside the Widgets settings row or the new-tab configure sheet. */
export function QuickLinksConfig() {
  const { settings, update } = useSettings();
  const [label, setLabel] = useState("");
  const [url, setUrl] = useState("");
  const [errors, setErrors] = useState<{ label?: string; url?: string }>({});
  const labelRef = useRef<HTMLInputElement>(null);
  const urlRef = useRef<HTMLInputElement>(null);

  const add = (e: FormEvent) => {
    e.preventDefault();
    const trimmedLabel = label.trim();
    const normalized = normalizeUrl(url);
    const next: typeof errors = {};
    if (!trimmedLabel) next.label = "Add a label.";
    if (!normalized) next.url = "Enter a valid URL, like github.com.";
    setErrors(next);
    if (next.label) return labelRef.current?.focus();
    if (next.url) return urlRef.current?.focus();

    update({
      ...settings,
      quickLinks: [
        ...settings.quickLinks,
        { id: crypto.randomUUID(), label: trimmedLabel, url: normalized! },
      ],
    });
    setLabel("");
    setUrl("");
    toast.success(`Added "${trimmedLabel}".`);
  };

  const remove = (id: string, name: string) => {
    update({
      ...settings,
      quickLinks: settings.quickLinks.filter((l) => l.id !== id),
    });
    toast(`Removed "${name}".`);
  };

  const reset = () => {
    update({ ...settings, quickLinks: DEFAULT_QUICK_LINKS });
    toast.success("Quick links reset to defaults.");
  };

  const count = settings.quickLinks.length;

  return (
    <div className="space-y-8">
      <SettingsSection
        title="Your links"
        description={
          <>
            <span className="font-mono tabular-nums">{count}</span>{" "}
            {count === 1 ? "link" : "links"}
          </>
        }
        action={
          <Button onClick={reset}>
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
                    data-variant="ghost"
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
        <form onSubmit={add} noValidate className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-[180px_1fr]">
            <Field invalid={!!errors.label}>
              <FieldLabel>Label</FieldLabel>
              <Input
                ref={labelRef}
                value={label}
                onValueChange={setLabel}
                placeholder="GitHub"
              />
              {errors.label && <FieldError>{errors.label}</FieldError>}
            </Field>
            <Field invalid={!!errors.url}>
              <FieldLabel>URL</FieldLabel>
              <Input
                ref={urlRef}
                value={url}
                onValueChange={setUrl}
                placeholder="https://github.com"
                className="font-mono"
              />
              {errors.url && <FieldError>{errors.url}</FieldError>}
            </Field>
          </div>
          <div className="flex justify-end">
            <Button type="submit" data-variant="solid">
              <Plus /> Add link
            </Button>
          </div>
        </form>
      </SettingsSection>
    </div>
  );
}
