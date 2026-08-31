import { CloudSun, Newspaper, Slash, Timer } from "lucide-react";
import { SiGithub } from "react-icons/si";
import { SettingsPage, SettingsSection } from "@/components/settings/section";

const SOURCES = [
  { Icon: Newspaper, text: "News: Hacker News, DEV, and Lobsters public APIs." },
  {
    Icon: SiGithub,
    text: "GitHub Trending: most-starred repositories this week.",
  },
  { Icon: CloudSun, text: "Weather and AQI: Open-Meteo, located by device GPS." },
  { Icon: Timer, text: "Coding stats: WakaTime, using your own API key." },
];

export function AboutSettings() {
  return (
    <SettingsPage
      title="About"
      description="Tech news, live weather, GitHub trends, coding stats, and quick tasks, on every new tab."
    >
      <SettingsSection title="Tips">
        <ul className="space-y-3 text-sm text-muted-foreground">
          <li className="flex items-center gap-2 text-balance">
            Press{" "}
            <kbd className="inline-flex items-center gap-1 rounded border bg-muted px-1.5 py-0.5 font-mono text-xs">
              <Slash className="size-3" />
            </kbd>{" "}
            anywhere to focus search.
          </li>
          <li className="text-balance">
            Open a new tab and click{" "}
            <span className="font-medium text-foreground">Customize</span> to add,
            remove, drag, and resize widgets.
          </li>
        </ul>
      </SettingsSection>

      <SettingsSection title="Data sources">
        <ul className="divide-y divide-border border-y border-border">
          {SOURCES.map(({ Icon, text }) => (
            <li key={text} className="flex items-center gap-3 py-3.5">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-md border bg-muted/40 text-muted-foreground [&_svg]:size-4">
                <Icon />
              </span>
              <span className="text-sm text-foreground/90 text-balance">
                {text}
              </span>
            </li>
          ))}
        </ul>
      </SettingsSection>

      <p className="max-w-prose text-xs leading-relaxed text-muted-foreground">
        All requests go directly from your browser to each service. Settings and
        tasks live in this browser only.
      </p>
    </SettingsPage>
  );
}
