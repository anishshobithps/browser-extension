import { useClock } from "@/hooks/use-clock";

function greeting(hour: number): string {
  if (hour < 5) return "Still up";
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export function Clock({ name }: { name: string }) {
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
  );
}
