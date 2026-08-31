import { useCallback } from "react";
import { ArrowUp, MessageSquare, Newspaper, WifiOff } from "lucide-react";
import { cn } from "@/lib/cn";
import { MINUTE } from "@/lib/cache";
import { compact, relativeTime } from "@/lib/format";
import { SOURCES, type NewsItem, type NewsSource, type SourceId } from "@/lib/news";
import { useCachedResource } from "@/hooks/use-cached-resource";
import { SOURCE_ICON } from "@/components/shared/source-icons";
import { ScrollFade } from "@/components/newtab/scroll-fade";
import { WidgetCard } from "@/components/newtab/widget-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";

const SHORT: Record<SourceId, string> = {
  hackernews: "HN",
  devto: "DEV",
  lobsters: "Lobsters",
};

export function NewsPanel({ className }: { className?: string }) {
  return (
    <WidgetCard className={className}>
      <Tabs
        defaultValue={SOURCES[0].id}
        className="flex min-h-0 flex-1 flex-col gap-0"
      >
        <div className="flex shrink-0 items-center gap-2 border-b px-3 py-2.5">
          <Newspaper className="ml-1 size-4 shrink-0 text-muted-foreground" />
          <TabsList variant="line" className="h-8 w-full">
            {SOURCES.map((source) => {
              const Icon = SOURCE_ICON[source.id];
              return (
                <TabsTrigger key={source.id} value={source.id} title={source.name}>
                  <Icon className="size-4" />
                  <span className="truncate">{SHORT[source.id]}</span>
                </TabsTrigger>
              );
            })}
          </TabsList>
        </div>

        {SOURCES.map((source) => (
          <TabsContent
            key={source.id}
            value={source.id}
            className="@container mt-0 flex min-h-0 flex-1 flex-col"
          >
            <NewsList source={source} />
          </TabsContent>
        ))}
      </Tabs>
    </WidgetCard>
  );
}

function NewsList({ source }: { source: NewsSource }) {
  const fetcher = useCallback(
    (signal: AbortSignal) => source.fetch(30, signal),
    [source],
  );
  const { data, loading, error } = useCachedResource<NewsItem[]>(
    `news:${source.id}`,
    10 * MINUTE,
    fetcher,
  );

  if (error && !data) {
    return (
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-2 px-6 py-8 text-center">
        <WifiOff className="size-6 text-muted-foreground/50" />
        <p className="text-balance text-xs text-muted-foreground">
          Couldn’t load. Check your connection.
        </p>
      </div>
    );
  }

  return (
    <ScrollFade>
      {loading && !data ? (
        <ListSkeleton />
      ) : (
        <ol>
          {data?.map((item, i) => (
            <NewsRow key={item.id} rank={i + 1} item={item} />
          ))}
        </ol>
      )}
    </ScrollFade>
  );
}

function NewsRow({ rank, item }: { rank: number; item: NewsItem }) {
  return (
    <li>
      <a
        href={item.url}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex gap-3 px-4 py-2 transition-colors hover:bg-accent"
      >
        <span className="w-4 shrink-0 pt-0.5 text-right font-mono text-xs text-muted-foreground tabular-nums">
          {rank}
        </span>
        <div className="min-w-0 flex-1">
          <p className="line-clamp-2 text-sm leading-snug text-foreground group-hover:text-brand-text">
            {item.title}
          </p>
          <div className="mt-1 flex items-center gap-2.5 font-mono text-xs text-muted-foreground tabular-nums">
            {item.points != null && (
              <span className="inline-flex items-center gap-0.5">
                <ArrowUp className="size-3" />
                {compact(item.points)}
              </span>
            )}
            {item.comments != null && (
              <span className="inline-flex items-center gap-0.5">
                <MessageSquare className="size-3" />
                {compact(item.comments)}
              </span>
            )}
            <span>{relativeTime(item.createdAt)}</span>
            {item.domain && (
              // Dropped first when the panel is squeezed, it's the least useful.
              <span className="hidden truncate text-muted-foreground @[16rem]:inline">
                {item.domain}
              </span>
            )}
          </div>
        </div>
      </a>
    </li>
  );
}

function ListSkeleton() {
  return (
    <div className="space-y-3.5 px-4 py-2">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="flex gap-3">
          <Skeleton className="h-3 w-3 shrink-0" />
          <div className="flex-1 space-y-1.5">
            <Skeleton className="h-3 w-[92%]" />
            <Skeleton className="h-2.5 w-20" />
          </div>
        </div>
      ))}
    </div>
  );
}
