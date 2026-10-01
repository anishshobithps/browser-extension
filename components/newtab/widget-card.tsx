import type { ReactNode } from "react";
import { RotateCw, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/cn";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ErrorBoundary } from "@/components/shared/error-boundary";

function WidgetFallback() {
  return (
    <WidgetMessage
      icon={<TriangleAlert />}
      title="This widget couldn't render"
      description="Something in it broke while drawing."
      action={
        <Button size="sm" variant="outline" onClick={() => window.location.reload()}>
          <RotateCw /> Reload tab
        </Button>
      }
    />
  );
}

export function WidgetCard({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <Card
      className={cn(
        "flex min-h-0 flex-col gap-0 overflow-hidden rounded-xl p-0",
        className,
      )}
    >
      <ErrorBoundary fallback={<WidgetFallback />}>{children}</ErrorBoundary>
    </Card>
  );
}

export function WidgetHeader({
  icon,
  title,
  href,
  meta,
  action,
}: {
  icon: ReactNode;
  title: ReactNode;
  href?: string;
  /** Quiet, right-aligned status text — "Updated 3m ago", a count. */
  meta?: ReactNode;
  action?: ReactNode;
}) {
  const inner = (
    <span className="flex min-w-0 items-center gap-2">
      <span className="shrink-0 text-muted-foreground [&_svg]:size-4">
        {icon}
      </span>
      <h2 className="truncate font-display text-sm font-semibold tracking-tight">
        {title}
      </h2>
    </span>
  );

  return (
    // No border — the header separates from the body through space, not a
    // line, and a fixed height keeps every widget's title sitting on the
    // same baseline across the grid regardless of icon or action count.
    <header className="flex h-10 shrink-0 items-center justify-between gap-2 px-3.5">
      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="group min-w-0 transition-colors duration-150 ease-out hover:text-brand-text"
        >
          {inner}
        </a>
      ) : (
        inner
      )}
      {(meta || action) && (
        <div className="flex shrink-0 items-center gap-0.5">
          {meta && (
            <span className="mr-1 font-mono text-xs text-muted-foreground tabular-nums">
              {meta}
            </span>
          )}
          {action}
        </div>
      )}
    </header>
  );
}

export function WidgetBody({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("flex min-h-0 flex-1 flex-col", className)}>
      {children}
    </div>
  );
}

/**
 * The shared shape for every non-populated widget state — empty, error,
 * unconfigured, unavailable. One icon, one point of orientation, one
 * forward action, instead of each widget hand-rolling its own near-copy.
 */
export function WidgetMessage({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 px-6 py-8 text-center">
      <span className="text-muted-foreground/40 [&_svg]:size-8">{icon}</span>
      <div className="space-y-1">
        <p className="font-display text-sm font-semibold tracking-tight">
          {title}
        </p>
        {description && (
          <p className="text-balance text-xs text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}
