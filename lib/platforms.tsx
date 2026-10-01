import type { ComponentType, SVGProps } from "react";
import { Globe } from "lucide-react";
import {
  SiBluesky,
  SiDiscord,
  SiGithub,
  SiGitlab,
  SiInstagram,
  SiMastodon,
  SiReddit,
  SiX,
  SiYoutube,
} from "react-icons/si";
import { LinkedinIcon } from "@/components/shared/brand-icons";

/**
 * The scalable representation for "identity" links: a platform, a handle,
 * and a way to turn one into the other. Adding a platform is one entry here
 * — nothing else in the app hardcodes a specific service.
 */

type IconType = ComponentType<SVGProps<SVGSVGElement>>;

export type PlatformId =
  | "github"
  | "gitlab"
  | "linkedin"
  | "x"
  | "bluesky"
  | "mastodon"
  | "instagram"
  | "reddit"
  | "youtube"
  | "discord"
  | "website";

export interface PlatformDef {
  id: PlatformId;
  name: string;
  icon: IconType;
  /** Shown as the handle input's placeholder. */
  placeholder: string;
  /** Host(s) a pasted profile URL is recognized by, for `toHandle`. */
  host?: string | string[];
  /** Builds the profile URL from a stored handle. Omitted means the platform
   *  has no public profile page to link to (Discord) — copy-only. */
  url?: (handle: string) => string;
}

export const PLATFORMS: Record<PlatformId, PlatformDef> = {
  github: {
    id: "github",
    name: "GitHub",
    icon: SiGithub,
    placeholder: "octocat",
    host: "github.com",
    url: (h) => `https://github.com/${h}`,
  },
  gitlab: {
    id: "gitlab",
    name: "GitLab",
    icon: SiGitlab,
    placeholder: "octocat",
    host: "gitlab.com",
    url: (h) => `https://gitlab.com/${h}`,
  },
  linkedin: {
    id: "linkedin",
    name: "LinkedIn",
    icon: LinkedinIcon,
    placeholder: "ada-lovelace",
    host: "linkedin.com",
    url: (h) => `https://linkedin.com/in/${h}`,
  },
  x: {
    id: "x",
    name: "X",
    icon: SiX,
    placeholder: "octocat",
    host: ["x.com", "twitter.com"],
    url: (h) => `https://x.com/${h}`,
  },
  bluesky: {
    id: "bluesky",
    name: "Bluesky",
    icon: SiBluesky,
    placeholder: "ada.bsky.social",
    host: "bsky.app",
    url: (h) => `https://bsky.app/profile/${h}`,
  },
  mastodon: {
    id: "mastodon",
    name: "Mastodon",
    icon: SiMastodon,
    placeholder: "ada@mastodon.social",
    url: (h) => {
      const [user, instance] = h.replace(/^@/, "").split("@");
      return `https://${instance || "mastodon.social"}/@${user}`;
    },
  },
  instagram: {
    id: "instagram",
    name: "Instagram",
    icon: SiInstagram,
    placeholder: "octocat",
    host: "instagram.com",
    url: (h) => `https://instagram.com/${h}`,
  },
  reddit: {
    id: "reddit",
    name: "Reddit",
    icon: SiReddit,
    placeholder: "octocat",
    host: "reddit.com",
    url: (h) => `https://reddit.com/user/${h}`,
  },
  youtube: {
    id: "youtube",
    name: "YouTube",
    icon: SiYoutube,
    placeholder: "octocat",
    host: "youtube.com",
    url: (h) => `https://youtube.com/@${h}`,
  },
  discord: {
    id: "discord",
    name: "Discord",
    icon: SiDiscord,
    placeholder: "octocat",
    // No public profile-by-handle page — the identity area copies it instead.
  },
  website: {
    id: "website",
    name: "Website",
    icon: Globe,
    placeholder: "example.com",
    url: (h) => (/^https?:\/\//i.test(h) ? h : `https://${h}`),
  },
};

export const PLATFORM_IDS = Object.keys(PLATFORMS) as PlatformId[];

export function isPlatformId(value: string): value is PlatformId {
  return value in PLATFORMS;
}

function matchesHost(hostname: string, host: string | string[]): boolean {
  const hosts = Array.isArray(host) ? host : [host];
  return hosts.includes(hostname);
}

function lastPathSegment(pathname: string): string {
  return pathname.replace(/^\/+|\/+$/g, "").split("/").pop() ?? "";
}

/** Normalizes raw input into a stored handle: strips a leading `@`, or — for
 *  a platform with a recognizable profile URL — pulls the handle out of a
 *  pasted link, so either form works in the add-profile field. */
export function toHandle(platform: PlatformId, raw: string): string {
  const trimmed = raw.trim();
  if (platform === "website") {
    return trimmed.replace(/^https?:\/\//i, "").replace(/\/+$/, "");
  }
  if (platform === "mastodon") return trimmed.replace(/^@/, "");

  const def = PLATFORMS[platform];
  if (def.host && /^https?:\/\//i.test(trimmed)) {
    try {
      const url = new URL(trimmed);
      if (matchesHost(url.hostname.replace(/^www\./, ""), def.host)) {
        return lastPathSegment(url.pathname);
      }
    } catch {
      // Not a valid URL — fall through and treat it as a plain handle.
    }
  }
  return trimmed.replace(/^@/, "");
}

/** The profile's public URL, or `null` for a handle-only platform or an
 *  empty handle (nothing to link to yet). */
export function profileUrl(platform: PlatformId, handle: string): string | null {
  const def = PLATFORMS[platform];
  if (!def.url || !handle.trim()) return null;
  return def.url(handle.trim());
}
