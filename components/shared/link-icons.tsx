import type { ComponentType, SVGProps } from "react";
import {
  SiClaude,
  SiCloudflare,
  SiDiscord,
  SiFigma,
  SiGithub,
  SiGmail,
  SiGoogle,
  SiGooglegemini,
  SiInstagram,
  SiLinear,
  SiMdnwebdocs,
  SiNotion,
  SiNpm,
  SiReddit,
  SiSpotify,
  SiStackoverflow,
  SiVercel,
  SiX,
  SiYoutube,
} from "react-icons/si";
import { cn } from "@/lib/cn";

type IconType = ComponentType<SVGProps<SVGSVGElement>>;

/**
 * Brand glyphs keyed by a substring of the hostname. Kept curated (no external
 * favicon requests) so quick links stay private and render offline.
 */
const HOST_ICON: Array<[match: string, Icon: IconType]> = [
  ["github.com", SiGithub],
  ["mail.google.com", SiGmail],
  ["gmail.com", SiGmail],
  ["gemini.google.com", SiGooglegemini],
  ["google.com", SiGoogle],
  ["claude.ai", SiClaude],
  ["anthropic.com", SiClaude],
  ["vercel.com", SiVercel],
  ["npmjs.com", SiNpm],
  ["developer.mozilla.org", SiMdnwebdocs],
  ["stackoverflow.com", SiStackoverflow],
  ["notion.so", SiNotion],
  ["notion.com", SiNotion],
  ["cloudflare.com", SiCloudflare],
  ["youtube.com", SiYoutube],
  ["x.com", SiX],
  ["twitter.com", SiX],
  ["reddit.com", SiReddit],
  ["figma.com", SiFigma],
  ["linear.app", SiLinear],
  ["discord.com", SiDiscord],
  ["spotify.com", SiSpotify],
  ["instagram.com", SiInstagram],
];

function hostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

export function resolveLinkIcon(url: string): IconType | null {
  const host = hostname(url);
  if (!host) return null;
  const found = HOST_ICON.find(([match]) => host === match || host.endsWith(`.${match}`) || host.includes(match));
  return found?.[1] ?? null;
}

/** Renders a brand glyph when known, otherwise a monogram of the first letter. */
export function LinkIcon({
  url,
  label,
  className,
}: {
  url: string;
  label: string;
  className?: string;
}) {
  const Icon = resolveLinkIcon(url);
  if (Icon) return <Icon className={className} />;

  const letter = (label.trim()[0] || hostname(url)[0] || "•").toUpperCase();
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex items-center justify-center rounded-md bg-muted font-display text-[0.7em] font-semibold text-foreground/90",
        className,
      )}
    >
      {letter}
    </span>
  );
}
