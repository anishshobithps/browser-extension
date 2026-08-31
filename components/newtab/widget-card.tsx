import type { ReactNode } from "react";
import { TriangleAlert } from "lucide-react";
import { cn } from "@/lib/cn";
import { Card } from "@/components/ui/card";
import { ErrorBoundary } from "@/components/shared/error-boundary";

function WidgetFallback() {
  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 px-6 py-8 text-center">
      <TriangleAlert className="size-8 text-muted-foreground/40" />
      <div className="space-y-1">
        <p className="font-display text-sm font-semibold tracking-tight">
          Something broke
        </p>
        <p className="text-balance text-xs text-muted-foreground">
          This widget hit a snag. Reload the tab to try again.
        </p>
      </div>
    </div>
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
  action,
}: {
  icon: ReactNode;
  title: ReactNode;
  href?: string;
  action?: ReactNode;
}) {
  const inner = (
    <span className="flex min-w-0 items-center gap-2">
      <span className="shrink-0 text-muted-foreground [&_svg]:size-4">
        {icon}
      </span>
      <span className="truncate font-display text-sm font-semibold tracking-tight">
        {title}
      </span>
    </span>
  );

  return (
    <header className="flex shrink-0 items-center justify-between gap-2 border-b px-4 py-3">
      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="group min-w-0 transition-colors hover:text-brand-text"
        >
          {inner}
        </a>
      ) : (
        inner
      )}
      {action && <div className="flex shrink-0 items-center gap-1">{action}</div>}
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
