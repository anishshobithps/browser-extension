import { useMemo } from "react";
import { ArrowUp, MessageSquare, Newspaper, RefreshCw, Settings2, ShieldCheck, WifiOff } from "lucide-react";
import { cn } from "@/lib/cn";
import { newsFeed } from "@/lib/feeds";
import { newsFilterStore, type NewsFilter } from "@/lib/news-filter";
import { compact, relativeTime } from "@/lib/format";
import {
  SOURCES,
  mergeFeeds,
  sourceById,
  type NewsItem,
  type NewsSource,
  type SourceId,
} from "@/lib/news";
import { useCachedResource } from "@/hooks/use-cached-resource";
import { useSettings } from "@/hooks/use-settings";
import { useStored } from "@/hooks/use-stored";
import { useHostAccess } from "@/hooks/use-host-access";
import { useEditMode } from "@/components/newtab/edit-mode";
import { ScrollFade } from "@/components/newtab/scroll-fade";
import {
  WidgetCard,
  WidgetHeader,
  WidgetBody,
  WidgetMessage,
} from "@/components/newtab/widget-card";
import { Button } from "@ui-sdk/react/button";
import { Skeleton } from "@/components/shared/skeleton";
import { Toggle, ToggleGroup } from "@ui-sdk/react/toggle";
import { Hint } from "@/components/shared/hint";

function useSourceFeed(id: SourceId, enabled: boolean) {
  const feed = useMemo(() => newsFeed(id), [id]);
  const access = useHostAccess(feed.origin);
  const resource = useCachedResource(feed.key, feed.ttl, feed.fetch, {
    enabled: enabled && access.granted === true,
  });
  return {
    ...resource,
    loading: resource.loading || (enabled && access.granted === null),
    blocked: enabled && access.granted === false,
    allow: access.request,
  };
}

export function NewsPanel({ className }: { className?: string }) {
  const { settings } = useSettings();
  const { configure } = useEditMode();
  const enabledIds = settings.newsSources;

  const feeds = {
    hackernews: useSourceFeed("hackernews", enabledIds.includes("hackernews")),
    devto: useSourceFeed("devto", enabledIds.includes("devto")),
    lobsters: useSourceFeed("lobsters", enabledIds.includes("lobsters")),
  } satisfies Record<SourceId, ReturnType<typeof useSourceFeed>>;

  const enabledSources = SOURCES.filter((s) => enabledIds.includes(s.id));
  const filter = useStored(newsFilterStore);
  const activeFilter: NewsFilter =
    filter === "all" || enabledIds.includes(filter) ? filter : "all";

  const refreshing = enabledSources.some((s) => feeds[s.id].refreshing);
  const refreshAll = () => enabledSources.forEach((s) => feeds[s.id].refresh());
  const oldestUpdate = enabledSources.reduce<number | null>((oldest, s) => {
    const at = feeds[s.id].updatedAt;
    if (at == null) return oldest;
    return oldest == null ? at : Math.min(oldest, at);
  }, null);

  return (
    <WidgetCard className={cn("@container", className)}>
      <WidgetHeader
        icon={<Newspaper />}
        title="News"
        action={
          enabledSources.length > 0 && (
            <Hint
              label={
                oldestUpdate
                  ? `Oldest source updated ${relativeTime(Math.floor(oldestUpdate / 1000))} ago`
                  : "Refresh"
              }
              data-variant="ghost"
              onClick={refreshAll}
              aria-label="Refresh all sources"
            >
              <RefreshCw aria-hidden="true" className={cn(refreshing && "animate-spin")} />
            </Hint>
          )
        }
      />

      {enabledSources.length > 1 && (
        <div className="shrink-0 px-3.5 pb-2">
          <ToggleGroup
            value={[activeFilter]}
            onValueChange={([next]) => next && void newsFilterStore.set(next as NewsFilter)}
            aria-label="Filter news by source"
            className="flex-wrap justify-start"
          >
            <Toggle value="all" aria-label="All sources">
              All
            </Toggle>
            {enabledSources.map((source) => {
              const Icon = source.icon;
              return (
                <Toggle
                  key={source.id}
                  value={source.id}
                  aria-label={source.name}
                  title={source.name}
                >
                  <Icon className="size-3.5" />
                  <span className="hidden @[22rem]:inline">{source.short}</span>
                </Toggle>
              );
            })}
          </ToggleGroup>
        </div>
      )}

      <WidgetBody className="pt-0">
        {enabledSources.length === 0 ? (
          <WidgetMessage
            icon={<Newspaper />}
            title="No sources selected"
            description="Choose at least one news source to fetch."
            action={
              <Button onClick={() => configure("news")}>
                <Settings2 className="size-3.5" /> Choose sources
              </Button>
            }
          />
        ) : (
          <NewsList feeds={feeds} enabledSources={enabledSources} filter={activeFilter} />
        )}
      </WidgetBody>
    </WidgetCard>
  );
}

function NewsList({
  feeds,
  enabledSources,
  filter,
}: {
  feeds: Record<SourceId, ReturnType<typeof useSourceFeed>>;
  enabledSources: NewsSource[];
  filter: NewsFilter;
}) {
  const anyData = enabledSources.some((s) => feeds[s.id].data);
  const allFailed = enabledSources.every((s) => feeds[s.id].error && !feeds[s.id].data);
  const anyLoading = enabledSources.some((s) => feeds[s.id].loading);
  const failedSources = enabledSources.filter(
    (s) => feeds[s.id].error && feeds[s.id].data,
  );

  const blockedSources = enabledSources.filter((s) => feeds[s.id].blocked);
  const shownSources =
    filter === "all" ? enabledSources : enabledSources.filter((s) => s.id === filter);

  if (shownSources.every((s) => feeds[s.id].blocked)) {
    return (
      <WidgetMessage
        icon={<ShieldCheck />}
        title={`${shownSources.map((s) => s.name).join(", ")} needs access`}
        description="Allow this site to load its stories."
        action={<Button onClick={feeds[shownSources[0].id].allow}>Allow access</Button>}
      />
    );
  }

  if (allFailed) {
    return (
      <WidgetMessage
        icon={<WifiOff />}
        title="Couldn't load News"
        description="Check your connection, then retry."
        action={
          <Button
            onClick={() => enabledSources.forEach((s) => feeds[s.id].refresh())}
          >
            <RefreshCw /> Retry
          </Button>
        }
      />
    );
  }

  if (anyLoading && !anyData) {
    return <ListSkeleton />;
  }

  const items =
    filter === "all"
      ? mergeFeeds(
          Object.fromEntries(
            enabledSources.map((s) => [s.id, feeds[s.id].data ?? []]),
          ),
        )
      : (feeds[filter]?.data ?? []);

  if (items.length === 0) {
    return (
      <WidgetMessage icon={<Newspaper />} title="No articles" description="Nothing to show right now." />
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <ScrollFade>
        <ol className="grid @4xl:grid-cols-2">
          {items.map((item) => (
            <NewsRow key={item.id} item={item} />
          ))}
        </ol>
      </ScrollFade>
      {blockedSources.map((source) => (
        <p
          key={source.id}
          className="shrink-0 border-t border-border px-4 py-1.5 text-center text-xs text-muted-foreground"
        >
          {source.name} needs access ·{" "}
          <button
            type="button"
            onClick={feeds[source.id].allow}
            className="underline underline-offset-2 hover:text-foreground"
          >
            Allow
          </button>
        </p>
      ))}
      {failedSources.length > 0 && (
        <p className="shrink-0 border-t border-border px-4 py-1.5 text-center text-xs text-muted-foreground">
          {failedSources.map((s) => s.name).join(", ")} unavailable ·{" "}
          <button
            type="button"
            onClick={() => failedSources.forEach((s) => feeds[s.id].refresh())}
            className="underline underline-offset-2 hover:text-foreground"
          >
            Retry
          </button>
        </p>
      )}
    </div>
  );
}

function NewsRow({ item }: { item: NewsItem }) {
  const source = sourceById(item.source);
  const SourceIcon = source?.icon;
  return (
    <li>
      <div className="group flex gap-2.5 px-4 py-2 transition-colors duration-150 ease-out hover:bg-accent">
        {SourceIcon && (
          <span
            className="mt-0.5 shrink-0 text-muted-foreground [&_svg]:size-3.5"
            title={source!.name}
            aria-hidden="true"
          >
            <SourceIcon />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            title={item.title}
            className="line-clamp-2 text-pretty text-sm leading-snug text-foreground group-hover:text-brand-text visited:text-muted-foreground"
          >
            {item.title}
          </a>
          <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 font-mono text-xs text-muted-foreground tabular-nums">
            {item.points != null && (
              <span className="inline-flex items-center gap-0.5">
                <ArrowUp className="size-3" />
                {compact(item.points)}
              </span>
            )}
            {item.comments != null &&
              (item.commentsUrl ? (
                <a
                  href={item.commentsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-0.5 hover:text-foreground hover:underline underline-offset-2"
                >
                  <MessageSquare className="size-3" />
                  {compact(item.comments)}
                </a>
              ) : (
                <span className="inline-flex items-center gap-0.5">
                  <MessageSquare className="size-3" />
                  {compact(item.comments)}
                </span>
              ))}
            <span>{relativeTime(item.createdAt)}</span>
            {item.domain && (
              // Dropped first when the panel is squeezed, it's the least useful.
              <span className="hidden truncate text-muted-foreground @[16rem]:inline">
                {item.domain}
              </span>
            )}
            {item.also?.map((also) => {
              const alsoSource = sourceById(also.source);
              if (!alsoSource) return null;
              const AlsoIcon = alsoSource.icon;
              return (
                <a
                  key={also.source}
                  href={also.commentsUrl ?? item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={`Also on ${alsoSource.name}`}
                  className="inline-flex items-center text-muted-foreground/60 hover:text-foreground"
                >
                  <AlsoIcon className="size-3" />
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </li>
  );
}

function ListSkeleton() {
  return (
    <div className="space-y-3.5 px-4 py-2">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="flex gap-2.5">
          <Skeleton className="size-3.5 shrink-0 rounded-sm" />
          <div className="flex-1 space-y-1.5">
            <Skeleton className="h-3 w-[92%]" />
            <Skeleton className="h-2.5 w-20" />
          </div>
        </div>
      ))}
    </div>
  );
}
