import type { ReactNode } from "react";
import { CloudOff, Droplets, MapPin, Wind } from "lucide-react";
import { cn } from "@/lib/cn";
import { MINUTE } from "@/lib/cache";
import { aqiBand } from "@/lib/color";
import { getWeather, type WeatherSnapshot } from "@/lib/weather";
import { useCachedResource } from "@/hooks/use-cached-resource";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useThemeMode } from "@/hooks/use-theme";
import { weatherIcon } from "@/components/shared/source-icons";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";

/** Compact weather readout that lives inline in the top bar. */
export function HeaderWeather({ className }: { className?: string }) {
  const { data, loading, error } = useCachedResource(
    "weather",
    15 * MINUTE,
    getWeather,
  );
  const mode = useThemeMode();
  // Hover tooltips don't exist on touch, so the same detail opens in a drawer.
  const isWide = useMediaQuery("(min-width: 640px)");

  if (loading && !data) {
    return <Skeleton className="h-6 w-16 rounded-full" />;
  }
  if (error || !data) return null;

  const summary = <WeatherSummary data={data} className={className} />;

  if (!isWide) {
    return (
      <Drawer>
        <DrawerTrigger
          className="rounded-full px-1 py-0.5 transition-colors hover:bg-accent"
          aria-label="Weather details"
        >
          {summary}
        </DrawerTrigger>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle className="flex items-center gap-1.5 font-display tracking-tight">
              <MapPin className="size-4 text-muted-foreground" />
              {data.location.city}
            </DrawerTitle>
            <DrawerDescription>
              {data.condition} · feels like {data.feelsLikeC}°
            </DrawerDescription>
          </DrawerHeader>
          <div className="grid grid-cols-2 gap-3 p-4 pb-8">
            <Detail
              icon={<Droplets className="size-3.5" />}
              label="Humidity"
              value={`${data.humidity}%`}
            />
            <Detail
              icon={<Wind className="size-3.5" />}
              label="Wind"
              value={`${data.windKph} km/h`}
            />
            {data.aqi != null && (
              <Detail
                icon={
                  <span
                    className="size-2.5 rounded-full"
                    style={{ backgroundColor: aqiBand(data.aqi, mode).color }}
                  />
                }
                label="Air quality"
                value={`${data.aqi} · ${aqiBand(data.aqi, mode).label}`}
                className={data.pm25 == null ? undefined : "col-span-2"}
                hint={data.pm25 == null ? undefined : `PM2.5 ${data.pm25}µg/m³`}
              />
            )}
          </div>
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div className="cursor-default">{summary}</div>
      </TooltipTrigger>
      <TooltipContent className="flex flex-col gap-1">
        <span className="font-medium">
          {data.location.city} · {data.condition}
        </span>
        <span className="text-muted-foreground">
          Feels like {data.feelsLikeC}°
        </span>
        <span className="flex items-center gap-3 font-mono text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Droplets className="size-3" /> {data.humidity}%
          </span>
          <span className="inline-flex items-center gap-1">
            <Wind className="size-3" /> {data.windKph} km/h
          </span>
        </span>
        {data.aqi != null && (
          <span className="text-muted-foreground">
            AQI {data.aqi} · {aqiBand(data.aqi, mode).label}
            {data.pm25 != null && ` · PM2.5 ${data.pm25}µg/m³`}
          </span>
        )}
      </TooltipContent>
    </Tooltip>
  );
}

function WeatherSummary({
  data,
  className,
}: {
  data: WeatherSnapshot;
  className?: string;
}) {
  const mode = useThemeMode();
  const Icon = data.icon ? weatherIcon(data.icon, data.isDay) : CloudOff;

  return (
    <span className={cn("flex items-center gap-1.5", className)}>
      <Icon className="size-4 shrink-0 text-brand-text" strokeWidth={1.75} />
      <span className="font-mono text-sm font-medium tabular-nums leading-none">
        {data.tempC}°
      </span>
      <span className="hidden whitespace-nowrap text-muted-foreground text-xs md:inline">
        {data.condition}
      </span>
      {data.aqi != null && (
        <span
          className="ml-0.5 size-2 shrink-0 rounded-full"
          style={{ backgroundColor: aqiBand(data.aqi, mode).color }}
        />
      )}
    </span>
  );
}

function Detail({
  icon,
  label,
  value,
  hint,
  className,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  hint?: string;
  className?: string;
}) {
  return (
    <div className={cn("rounded-lg border p-3", className)}>
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        {icon}
        {label}
      </p>
      <p className="mt-0.5 font-display text-base font-semibold tracking-tight">
        {value}
      </p>
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}
