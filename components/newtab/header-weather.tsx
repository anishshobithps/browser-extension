import type { ReactNode } from "react";
import { CloudOff, Droplets, MapPin, Wind } from "lucide-react";
import { cn } from "@/lib/cn";
import { MINUTE } from "@/lib/cache";
import { aqiBand } from "@/lib/color";
import { getWeather, type WeatherSnapshot } from "@/lib/weather";
import { useCachedResource } from "@/hooks/use-cached-resource";
import { useThemeMode } from "@/hooks/use-theme";
import { weatherIcon } from "@/components/shared/source-icons";
import { Skeleton } from "@/components/ui/skeleton";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

/** Compact weather readout in the top bar. One Popover at every width — a
 *  hover tooltip doesn't exist on touch, and a drawer for the same handful
 *  of numbers was two components doing one job. */
export function HeaderWeather({ className }: { className?: string }) {
  const { data, loading, error } = useCachedResource(
    "weather",
    15 * MINUTE,
    getWeather,
  );
  const mode = useThemeMode();

  if (loading && !data) {
    return <Skeleton className="h-6 w-16 rounded-full" />;
  }
  if (error || !data) return null;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="rounded-full px-1 py-0.5 transition-colors duration-150 ease-out hover:bg-accent focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
          aria-label={`Weather: ${data.tempC}° and ${data.condition} in ${data.location.city}`}
        >
          <WeatherSummary data={data} className={className} />
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-60">
        <div className="space-y-3">
          <div>
            <p className="flex items-center gap-1.5 font-display text-sm font-semibold tracking-tight">
              <MapPin className="size-3.5 text-muted-foreground" />
              {data.location.city}
            </p>
            <p className="text-xs text-muted-foreground">
              {data.condition} · feels like {data.feelsLikeC}°
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2">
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
        </div>
      </PopoverContent>
    </Popover>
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
