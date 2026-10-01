import type { ReactNode } from "react";
import { AtSign, Copy, MoreHorizontal } from "lucide-react";
import { toast } from "sonner";
import { PLATFORMS, profileUrl } from "@/lib/platforms";
import type { Profile } from "@/lib/settings";
import { useSettings } from "@/hooks/use-settings";
import { useMediaQuery } from "@/hooks/use-media-query";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

const INLINE_LIMIT = 5;

async function copyHandle(profile: Profile): Promise<void> {
  try {
    await navigator.clipboard.writeText(profile.handle);
    toast.success("Copied.");
  } catch {
    toast.error("Couldn't copy.");
  }
}

/** One profile, inline: a link for platforms with a public profile page, a
 *  copy button for the ones without (Discord). Same interaction either way —
 *  press it, get the handle. */
function ProfileLink({ profile }: { profile: Profile }) {
  const def = PLATFORMS[profile.platform];
  const Icon = def.icon;
  const url = profileUrl(profile.platform, profile.handle);

  const trigger = url ? (
    <Button variant="ghost" size="icon-sm" asChild>
      <a href={url} target="_blank" rel="noopener noreferrer" aria-label={`${def.name}, ${profile.handle}`}>
        <Icon className="size-4" />
      </a>
    </Button>
  ) : (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      onClick={() => copyHandle(profile)}
      aria-label={`Copy ${def.name} handle, ${profile.handle}`}
    >
      <Icon className="size-4" />
    </Button>
  );

  return (
    <Tooltip>
      <TooltipTrigger asChild>{trigger}</TooltipTrigger>
      <TooltipContent>
        {def.name} · {profile.handle}
        {!url && " · copy"}
      </TooltipContent>
    </Tooltip>
  );
}

function ProfileRow({ profile }: { profile: Profile }) {
  const def = PLATFORMS[profile.platform];
  const Icon = def.icon;
  const url = profileUrl(profile.platform, profile.handle);
  const rowClass =
    "flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-sm transition-colors duration-150 ease-out hover:bg-accent";

  if (url) {
    return (
      <a href={url} target="_blank" rel="noopener noreferrer" className={rowClass}>
        <Icon className="size-4 shrink-0 text-muted-foreground" />
        <span className="min-w-0 flex-1 truncate">{def.name}</span>
        <span className="shrink-0 font-mono text-xs text-muted-foreground">{profile.handle}</span>
      </a>
    );
  }
  return (
    <button type="button" onClick={() => copyHandle(profile)} className={rowClass}>
      <Icon className="size-4 shrink-0 text-muted-foreground" />
      <span className="min-w-0 flex-1 truncate">{def.name}</span>
      <span className="shrink-0 font-mono text-xs text-muted-foreground">{profile.handle}</span>
      <Copy className="size-3.5 shrink-0 text-muted-foreground" />
    </button>
  );
}

function ProfilesPopover({
  profiles,
  trigger,
  label,
}: {
  profiles: Profile[];
  trigger: ReactNode;
  label: string;
}) {
  return (
    <Popover>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent align="end" className="w-64 p-1.5">
        <p className="px-2 py-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground">
          {label}
        </p>
        <ul className="space-y-0.5">
          {profiles.map((p) => (
            <li key={p.id}>
              <ProfileRow profile={p} />
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}

/** Configured social/developer identities, shown inline in the status line.
 *  Renders nothing with zero profiles — discovery happens in Settings and
 *  the popup, not by cluttering an empty top bar with an empty affordance. */
export function ProfileLinks() {
  const { settings } = useSettings();
  const isWide = useMediaQuery("(min-width: 1024px)");
  const profiles = settings.profiles.filter((p) => p.enabled && p.handle.trim());

  if (profiles.length === 0) return null;

  if (!isWide) {
    return (
      <ProfilesPopover
        profiles={profiles}
        label="Profiles"
        trigger={
          <Button variant="ghost" size="icon-sm" aria-label={`Profiles (${profiles.length})`}>
            <AtSign className="size-4" />
          </Button>
        }
      />
    );
  }

  const shown = profiles.slice(0, INLINE_LIMIT);
  const overflow = profiles.slice(INLINE_LIMIT);

  return (
    <nav aria-label="Profiles" className="flex items-center gap-0.5">
      {shown.map((p) => (
        <ProfileLink key={p.id} profile={p} />
      ))}
      {overflow.length > 0 && (
        <ProfilesPopover
          profiles={overflow}
          label="More profiles"
          trigger={
            <Button variant="ghost" size="icon-sm" aria-label={`${overflow.length} more profiles`}>
              <MoreHorizontal className="size-4" />
            </Button>
          }
        />
      )}
    </nav>
  );
}
