import { type FormEvent, useId, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Link2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/cn";
import { PLATFORM_IDS, PLATFORMS, profileUrl, toHandle, type PlatformId } from "@/lib/platforms";
import type { Profile } from "@/lib/settings";
import { useSettings } from "@/hooks/use-settings";
import {
  SettingsEmpty,
  SettingsPage,
  SettingsSection,
} from "@/components/settings/section";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

/** A native `<select>`, styled to match `Input` — a dropdown of ten fixed
 *  platform options has no need for a headless combobox. */
function PlatformSelect({
  value,
  onChange,
  id,
}: {
  value: PlatformId;
  onChange: (v: PlatformId) => void;
  id: string;
}) {
  return (
    <select
      id={id}
      value={value}
      onChange={(e) => onChange(e.target.value as PlatformId)}
      className="h-9 w-full min-w-0 rounded-md border border-input bg-transparent px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:bg-input/30"
    >
      {PLATFORM_IDS.map((pid) => (
        <option key={pid} value={pid}>
          {PLATFORMS[pid].name}
        </option>
      ))}
    </select>
  );
}

export function ProfilesSettings() {
  const { settings, update } = useSettings();
  const [platform, setPlatform] = useState<PlatformId>("github");
  const [handle, setHandle] = useState("");
  const [error, setError] = useState<string | null>(null);
  const handleId = useId();
  const platformId = useId();
  const handleRef = useRef<HTMLInputElement>(null);

  const profiles = settings.profiles;

  const add = (e: FormEvent) => {
    e.preventDefault();
    const normalized = toHandle(platform, handle);
    if (!normalized) {
      setError(`Enter your ${PLATFORMS[platform].name} handle.`);
      return handleRef.current?.focus();
    }
    setError(null);
    update({
      ...settings,
      profiles: [
        ...profiles,
        { id: crypto.randomUUID(), platform, handle: normalized, enabled: true },
      ],
    });
    setHandle("");
    toast.success(`Added ${PLATFORMS[platform].name}.`);
  };

  const toggle = (id: string) =>
    update({
      ...settings,
      profiles: profiles.map((p) => (p.id === id ? { ...p, enabled: !p.enabled } : p)),
    });

  const move = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= profiles.length) return;
    const next = [...profiles];
    [next[index], next[target]] = [next[target], next[index]];
    update({ ...settings, profiles: next });
  };

  const remove = (id: string) => {
    const removed = profiles.find((p) => p.id === id);
    const index = profiles.findIndex((p) => p.id === id);
    update({ ...settings, profiles: profiles.filter((p) => p.id !== id) });
    if (!removed) return;
    toast(`Removed ${profileLabel(removed)}.`, {
      action: {
        label: "Undo",
        onClick: () => {
          const restored = [...profiles];
          restored.splice(index, 0, removed);
          update({ ...settings, profiles: restored });
        },
      },
    });
  };

  const previewUrl = handle.trim() ? profileUrl(platform, toHandle(platform, handle)) : null;

  return (
    <SettingsPage
      title="Profiles"
      description="Your social and developer identities, shown as quick links in the new-tab status line and in the popup."
    >
      <SettingsSection
        title="Your profiles"
        description={
          <>
            <span className="font-mono tabular-nums">{profiles.length}</span>{" "}
            {profiles.length === 1 ? "profile" : "profiles"}
          </>
        }
      >
        {profiles.length === 0 ? (
          <SettingsEmpty icon={<Link2 />}>
            No profiles yet. Add one below.
          </SettingsEmpty>
        ) : (
          <ul className="divide-y divide-border border-y border-border">
            {profiles.map((p, i) => (
              <ProfileRow
                key={p.id}
                profile={p}
                isFirst={i === 0}
                isLast={i === profiles.length - 1}
                onToggle={() => toggle(p.id)}
                onMoveUp={() => move(i, -1)}
                onMoveDown={() => move(i, 1)}
                onRemove={() => remove(p.id)}
              />
            ))}
          </ul>
        )}
      </SettingsSection>

      <SettingsSection title="Add a profile">
        <form onSubmit={add} noValidate className="max-w-lg space-y-4">
          <div className="grid gap-4 sm:grid-cols-[160px_1fr]">
            <div className="space-y-1.5">
              <Label htmlFor={platformId}>Platform</Label>
              <PlatformSelect id={platformId} value={platform} onChange={setPlatform} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={handleId}>Handle</Label>
              <Input
                id={handleId}
                ref={handleRef}
                value={handle}
                onChange={(e) => {
                  setHandle(e.target.value);
                  if (error) setError(null);
                }}
                placeholder={PLATFORMS[platform].placeholder}
                className="font-mono"
                aria-invalid={!!error}
                aria-describedby={error ? `${handleId}-error` : undefined}
              />
              {error && (
                <p id={`${handleId}-error`} className="text-xs text-destructive">
                  {error}
                </p>
              )}
            </div>
          </div>
          {previewUrl && (
            <p className="truncate font-mono text-xs text-muted-foreground">{previewUrl}</p>
          )}
          <div className="flex justify-end">
            <Button type="submit" size="sm">
              <Plus /> Add profile
            </Button>
          </div>
        </form>
      </SettingsSection>
    </SettingsPage>
  );
}

function profileLabel(p: Profile): string {
  const def = PLATFORMS[p.platform];
  return `${def?.name ?? p.platform} (${p.handle})`;
}

function ProfileRow({
  profile,
  isFirst,
  isLast,
  onToggle,
  onMoveUp,
  onMoveDown,
  onRemove,
}: {
  profile: Profile;
  isFirst: boolean;
  isLast: boolean;
  onToggle: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onRemove: () => void;
}) {
  // A platform id from an older build that no longer exists still shows up
  // (with a neutral icon) and can still be reordered or removed — it just
  // can't be relinked, since there's nothing left to look it up against.
  const def = PLATFORMS[profile.platform] as (typeof PLATFORMS)[PlatformId] | undefined;
  const Icon = def?.icon ?? Link2;
  const name = def?.name ?? profile.platform;
  const url = def ? profileUrl(profile.platform, profile.handle) : null;
  const switchId = `profile-${profile.id}`;

  return (
    <li className={cn("flex items-center gap-3 py-3", !profile.enabled && "opacity-60")}>
      <span className="flex size-9 shrink-0 items-center justify-center rounded-md border bg-muted/40 text-muted-foreground [&_svg]:size-4">
        <Icon />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-foreground">
          {name} <span className="font-mono font-normal text-muted-foreground">· {profile.handle}</span>
        </p>
        {url && <p className="truncate font-mono text-xs text-muted-foreground">{url}</p>}
      </div>
      <div className="flex shrink-0 items-center gap-0.5">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={onMoveUp}
          disabled={isFirst}
          aria-label={`Move ${name} up`}
        >
          <ArrowUp />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={onMoveDown}
          disabled={isLast}
          aria-label={`Move ${name} down`}
        >
          <ArrowDown />
        </Button>
        <Switch
          id={switchId}
          checked={profile.enabled}
          onCheckedChange={onToggle}
          aria-label={profile.enabled ? `Hide ${name}` : `Show ${name}`}
        />
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="text-muted-foreground hover:text-destructive"
          onClick={onRemove}
          aria-label={`Remove ${name}`}
        >
          <Trash2 />
        </Button>
      </div>
    </li>
  );
}
