import { useCallback } from "react";
import { RefreshCw, Star, WifiOff } from "lucide-react";
import { SiGithub } from "react-icons/si";
import { cn } from "@/lib/cn";
import { MINUTE } from "@/lib/cache";
import { colorForLabel } from "@/lib/color";
import { compact } from "@/lib/format";
import { fetchTrending, type Repo } from "@/lib/github";
import { useCachedResource } from "@/hooks/use-cached-resource";
import { useThemeMode } from "@/hooks/use-theme";
import { ScrollFade } from "@/components/newtab/scroll-fade";
import { WidgetCard, WidgetHeader, WidgetBody } from "@/components/newtab/widget-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export function GithubTrending({ className }: { className?: string }) {
  const fetcher = useCallback(
    (signal: AbortSignal) => fetchTrending(30, signal),
    [],
  );
  const { data, loading, error, refresh } = useCachedResource<Repo[]>(
    "github:trending",
    30 * MINUTE,
    fetcher,
  );

  return (
    <WidgetCard className={className}>
      <WidgetHeader
        icon={<SiGithub />}
        title="Trending"
        href="https://github.com/trending"
        action={
          <Button
            variant="outline"
            size="icon-xs"
            onClick={refresh}
            aria-label="Refresh trending"
          >
            <RefreshCw className={cn(loading && data && "animate-spin")} />
          </Button>
        }
      />
      <WidgetBody className="@container">
        {error && !data ? (
          <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-2 px-6 py-8 text-center">
            <WifiOff className="size-6 text-muted-foreground/50" />
            <p className="text-balance text-xs text-muted-foreground">
              Couldn’t load. Check your connection.
            </p>
          </div>
        ) : (
          <ScrollFade>
            {loading && !data ? (
              <RepoSkeleton />
            ) : (
              <ol>
                {data?.map((repo) => (
                  <RepoRow key={repo.id} repo={repo} />
                ))}
              </ol>
            )}
          </ScrollFade>
        )}
      </WidgetBody>
    </WidgetCard>
  );
}

function RepoRow({ repo }: { repo: Repo }) {
  const mode = useThemeMode();
  const [owner, name] = repo.name.split("/");
  return (
    <li>
      <a
        href={repo.url}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex items-start justify-between gap-3 px-4 py-2 transition-colors hover:bg-accent"
      >
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm leading-snug">
            <span className="text-muted-foreground">{owner}/</span>
            <span className="font-semibold text-foreground group-hover:text-brand-text">
              {name}
            </span>
          </p>
          {repo.description && (
            <p className="mt-0.5 truncate text-xs text-muted-foreground">
              {repo.description}
            </p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2.5 pt-0.5 font-mono text-xs text-muted-foreground tabular-nums">
          {repo.language && (
            <span className="inline-flex items-center gap-1">
              <span
                className="size-2 rounded-full"
                style={{ backgroundColor: colorForLabel(repo.language, mode) }}
              />
              {/* The dot alone carries the language once space gets tight. */}
              <span className="hidden @[20rem]:inline">{repo.language}</span>
            </span>
          )}
          <span className="inline-flex items-center gap-0.5">
            <Star className="size-3" />
            {compact(repo.stars)}
          </span>
        </div>
      </a>
    </li>
  );
}

function RepoSkeleton() {
  return (
    <div className="space-y-3.5 px-4 py-2">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="space-y-1.5">
          <Skeleton className="h-3 w-1/2" />
          <Skeleton className="h-2.5 w-3/4" />
        </div>
      ))}
    </div>
  );
}
