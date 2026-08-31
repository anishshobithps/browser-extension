import { useClock } from "@/hooks/use-clock";
import { useSettings } from "@/hooks/use-settings";
import { LogoIcon } from "@/components/shared/logo-icon";
import { SearchBar } from "@/components/newtab/search-bar";
import { SiteNav } from "@/components/newtab/site-nav";
import { HeaderWeather } from "@/components/newtab/header-weather";
import { Separator } from "@/components/ui/separator";

function greeting(hour: number): string {
  if (hour < 5) return "Still up";
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export function TopBar() {
  const { settings } = useSettings();
  const name = settings.displayName.trim();
  const now = useClock();
  const time = now.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const date = now.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  return (
    // Below `sm` the search bar wraps onto its own full-width row while the
    // identity and the weather/menu cluster share the row above it.
    <header className="flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2.5 sm:flex-nowrap sm:gap-4 sm:px-4 lg:gap-5">
      <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
        <LogoIcon size={26} className="shrink-0 text-foreground" />
        <Separator orientation="vertical" className="!h-7" />
        <div className="flex min-w-0 flex-col gap-1">
          <span className="font-mono text-lg font-semibold leading-none tracking-tight tabular-nums sm:text-xl">
            {time}
          </span>
          <span className="truncate text-muted-foreground text-xs">
            <span className="hidden lg:inline">
              {greeting(now.getHours())}
              {name && `, ${name}`} ·{" "}
            </span>
            {date}
          </span>
        </div>
      </div>

      <div className="order-last flex w-full min-w-0 justify-center sm:order-none sm:w-auto sm:flex-1">
        <SearchBar />
      </div>

      <div className="ml-auto flex shrink-0 items-center gap-2 sm:ml-0 sm:gap-3">
        <HeaderWeather />
        <Separator orientation="vertical" className="!h-7 hidden sm:block" />
        <SiteNav />
      </div>
    </header>
  );
}
