import { type ReactNode, useCallback, useState } from "react";
import {
  Activity,
  Flame,
  Maximize2,
  RefreshCw,
  Settings2,
  ShieldAlert,
  Trophy,
  WifiOff,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { MINUTE } from "@/lib/cache";
import { categoricalPalette } from "@/lib/color";
import { updatedLabel } from "@/lib/format";
import { HttpError } from "@/lib/http";
import {
  dayLabel,
  fetchWakatime,
  shortDuration,
  type Breakdown,
  type WakaSlice,
  type WakatimeStats,
} from "@/lib/wakatime";
import { useCachedResource } from "@/hooks/use-cached-resource";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useSettings } from "@/hooks/use-settings";
import { useThemeMode } from "@/hooks/use-theme";
import { useEditMode } from "@/components/newtab/edit-mode";
import {
  WidgetCard,
  WidgetHeader,
  WidgetBody,
  WidgetMessage,
} from "@/components/newtab/widget-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const BREAKDOWNS: Array<{ id: Breakdown; label: string }> = [
  { id: "languages", label: "Languages" },
  { id: "projects", label: "Projects" },
  { id: "editors", label: "Editors" },
];

export function WakatimeWidget({ className }: { className?: string }) {
  const { settings } = useSettings();
  const { configure } = useEditMode();
  const apiKey = settings.wakatimeApiKey.trim();

  // Only ever invoked while `enabled` (apiKey is set) — see the hook call.
  const fetcher = useCallback(
    (signal: AbortSignal) => fetchWakatime(apiKey, signal),
    [apiKey],
  );
  const { data, loading, refreshing, error, refresh, updatedAt } =
    useCachedResource<WakatimeStats>(
      `wakatime:${apiKey.length}:${apiKey.slice(0, 3)}`,
      30 * MINUTE,
      fetcher,
      { enabled: !!apiKey },
    );
  const unauthorized =
    error instanceof HttpError && (error.status === 401 || error.status === 403);

  return (
    <WidgetCard className={className}>
      <WidgetHeader
        icon={<Activity />}
        title="WakaTime"
        href="https://wakatime.com/dashboard"
        action={
          apiKey && (
            <>
              {data && <WakaDetail data={data} />}
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={refresh}
                    aria-label="Refresh stats"
                  >
                    <RefreshCw className={cn(refreshing && "animate-spin")} />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>{updatedLabel(updatedAt)}</TooltipContent>
              </Tooltip>
            </>
          )
        }
      />
      <WidgetBody className="p-4">
        {!apiKey ? (
          <WidgetMessage
            icon={<Activity />}
            title="Track your coding time"
            description="Connect WakaTime to see hours, streaks, and languages here."
            action={
              <Button size="sm" variant="outline" onClick={() => configure("wakatime")}>
                <Settings2 className="size-3.5" /> Set API key
              </Button>
            }
          />
        ) : loading && !data ? (
          <WakaSkeleton />
        ) : unauthorized ? (
          <WidgetMessage
            icon={<ShieldAlert />}
            title="WakaTime rejected this API key"
            description="Double-check the key, then reconnect."
            action={
              <Button size="sm" variant="outline" onClick={() => configure("wakatime")}>
                <Settings2 className="size-3.5" /> Update key
              </Button>
            }
          />
        ) : error || !data ? (
          <WidgetMessage
            icon={<WifiOff />}
            title="Couldn't load WakaTime"
            description="Check your connection, then retry."
            action={
              <Button size="sm" variant="outline" onClick={refresh}>
                <RefreshCw /> Retry
              </Button>
            }
          />
        ) : (
          <WakaSummary data={data} />
        )}
      </WidgetBody>
    </WidgetCard>
  );
}

function WakaSummary({ data }: { data: WakatimeStats }) {
  const mode = useThemeMode();
  const langs = data.languages.slice(0, 6);
  const colors = categoricalPalette(langs.length, mode);
  return (
    <div className="@container flex min-h-0 flex-1 flex-col gap-3">
      <div className="shrink-0">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <p className="font-display text-xl font-semibold leading-none tracking-tight @[16rem]:text-2xl">
            {data.totalText}
          </p>
          {data.streak > 1 && (
            <Badge variant="secondary" className="gap-1 text-brand-text">
              <Flame className="size-3" />
              {data.streak}d streak
            </Badge>
          )}
        </div>
        <p className="mt-1.5 text-xs text-muted-foreground">
          {data.dailyAverageText} / day · last 7 days
        </p>
      </div>

      {data.days.length > 0 && (
        <DailyChart days={data.days} className="h-16 w-full @[20rem]:h-20" />
      )}

      {/* The panel is user-resizable, so the list scrolls rather than clips. */}
      {data.languages.length > 0 && (
        <ul className="grid min-h-0 flex-1 auto-rows-min gap-1 overflow-y-auto @[22rem]:grid-cols-2 @[22rem]:gap-x-4">
          {langs.map((l, i) => (
            <SliceRow key={l.name} slice={l} color={colors[i]} />
          ))}
        </ul>
      )}
    </div>
  );
}

function SliceRow({ slice, color }: { slice: WakaSlice; color: string }) {
  return (
    <li className="flex items-center gap-2 text-xs text-muted-foreground">
      <span
        className="size-2 shrink-0 rounded-full"
        style={{ backgroundColor: color }}
      />
      <span className="min-w-0 flex-1 truncate text-foreground">
        {slice.name}
      </span>
      <span className="shrink-0 font-mono tabular-nums">
        {Math.round(slice.percent)}%
      </span>
    </li>
  );
}

/**
 * Seven plain bars rather than a charting library: at 60-130px tall a real
 * chart spends most of its box on axis chrome, and this scales cleanly with
 * the widget as the user resizes it.
 */
function DailyChart({
  days,
  className,
  showLabels = true,
}: {
  days: WakatimeStats["days"];
  className?: string;
  showLabels?: boolean;
}) {
  const peak = Math.max(...days.map((d) => d.seconds), 1);

  return (
    <div className={cn("flex shrink-0 flex-col gap-1", className)}>
      <div className="flex min-h-0 flex-1 items-end gap-1">
        {days.map((day) => {
          const ratio = day.seconds / peak;
          return (
            <Tooltip key={day.date}>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  className="flex h-full min-w-0 flex-1 items-end rounded-sm focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                  aria-label={`${dayLabel(day.date)}: ${shortDuration(day.seconds)}`}
                >
                  <span
                    className="w-full rounded-[3px] bg-brand transition-opacity hover:opacity-100"
                    style={{
                      // Empty days keep a sliver so the week reads as seven bars.
                      height: `${Math.max(ratio * 100, 3)}%`,
                      opacity: day.seconds ? 0.4 + 0.6 * ratio : 0.15,
                    }}
                  />
                </button>
              </TooltipTrigger>
              <TooltipContent>
                <span className="font-medium">{dayLabel(day.date)}</span>
                <span className="ml-1.5 font-mono text-muted-foreground tabular-nums">
                  {shortDuration(day.seconds)}
                </span>
              </TooltipContent>
            </Tooltip>
          );
        })}
      </div>
      {showLabels && (
        <div aria-hidden className="flex gap-1">
          {days.map((day) => (
            <span
              key={day.date}
              className="min-w-0 flex-1 text-center font-mono text-[9px] leading-none text-muted-foreground"
            >
              {day.label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

/** Full breakdown, a bottom drawer on phones, a side drawer on wider screens. */
function WakaDetail({ data }: { data: WakatimeStats }) {
  const [open, setOpen] = useState(false);
  const isWide = useMediaQuery("(min-width: 640px)");

  return (
    <Drawer
      open={open}
      onOpenChange={setOpen}
      direction={isWide ? "right" : "bottom"}
    >
      <DrawerTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label="View full stats">
          <Maximize2 />
        </Button>
      </DrawerTrigger>
      <DrawerContent className="sm:max-w-md">
        <DrawerHeader className="shrink-0 border-b">
          <DrawerTitle className="font-display tracking-tight">
            Coding activity
          </DrawerTitle>
          <DrawerDescription>Last 7 days on WakaTime</DrawerDescription>
        </DrawerHeader>

        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="grid grid-cols-2 gap-px bg-border">
            <Stat label="Total" value={data.totalText} />
            <Stat label="Daily average" value={data.dailyAverageText} />
            <Stat
              label="Best day"
              value={
                data.bestDay ? shortDuration(data.bestDay.seconds) : "—"
              }
              hint={data.bestDay ? dayLabel(data.bestDay.date) : undefined}
              icon={<Trophy className="size-3" />}
            />
            <Stat
              label="Streak"
              value={data.streak ? `${data.streak} days` : "—"}
              icon={<Flame className="size-3" />}
            />
            {data.allTimeText && (
              <Stat
                label="All time"
                value={data.allTimeText}
                className="col-span-2"
              />
            )}
          </div>

          {data.days.length > 0 && (
            <div className="border-b p-4">
              <DailyChart days={data.days} className="h-32 w-full gap-1.5" />
            </div>
          )}

          <Tabs defaultValue="languages" className="gap-0">
            <div className="border-b px-3 pt-2">
              <TabsList variant="line" className="h-8 w-full">
                {BREAKDOWNS.map((b) => (
                  <TabsTrigger key={b.id} value={b.id}>
                    {b.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </div>
            {BREAKDOWNS.map((b) => (
              <TabsContent key={b.id} value={b.id} className="mt-0 p-3">
                <SliceBars slices={data[b.id]} empty={`No ${b.label.toLowerCase()} tracked.`} />
              </TabsContent>
            ))}
          </Tabs>
        </div>

        <DrawerFooter className="shrink-0 flex-row justify-between border-t">
          <Button variant="outline" size="sm" asChild>
            <a
              href="https://wakatime.com/dashboard"
              target="_blank"
              rel="noopener noreferrer"
            >
              Open dashboard
            </a>
          </Button>
          <DrawerClose asChild>
            <Button size="sm">Done</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

function Stat({
  label,
  value,
  hint,
  icon,
  className,
}: {
  label: string;
  value: string;
  hint?: string;
  icon?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("bg-background px-4 py-3", className)}>
      <p className="flex items-center gap-1 text-xs text-muted-foreground">
        {icon}
        {label}
      </p>
      <p className="mt-0.5 truncate font-display text-base font-semibold tracking-tight">
        {value}
      </p>
      {hint && <p className="truncate text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

function SliceBars({ slices, empty }: { slices: WakaSlice[]; empty: string }) {
  const mode = useThemeMode();
  if (slices.length === 0) {
    return (
      <p className="py-6 text-center text-muted-foreground text-sm">{empty}</p>
    );
  }

  const colors = categoricalPalette(slices.length, mode);
  return (
    <ul className="space-y-2.5">
      {slices.map((s, i) => {
        const color = colors[i];
        return (
          <li key={s.name} className="space-y-1">
            <div className="flex items-baseline gap-2 text-xs">
              <span className="min-w-0 flex-1 truncate font-medium">
                {s.name}
              </span>
              <span className="shrink-0 font-mono text-muted-foreground tabular-nums">
                {shortDuration(s.seconds)}
              </span>
              <span className="w-9 shrink-0 text-right font-mono text-muted-foreground tabular-nums">
                {s.percent.toFixed(1)}%
              </span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${Math.max(s.percent, 1)}%`,
                  backgroundColor: color,
                }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function WakaSkeleton() {
  return (
    <div className="flex min-h-0 flex-1 flex-col justify-center gap-3">
      <Skeleton className="h-6 w-32" />
      <Skeleton className="h-3 w-40" />
      <Skeleton className="h-14 w-full" />
      <div className="space-y-1.5">
        <Skeleton className="h-3 w-28" />
        <Skeleton className="h-3 w-20" />
      </div>
    </div>
  );
}
