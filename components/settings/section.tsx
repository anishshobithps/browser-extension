import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Shared scaffolding for the options panels. The layout is intentionally
 * boxless: a page header, then settings grouped as rows separated by hairline
 * dividers, never bordered `bg-card` boxes floating in a void. The reading
 * column is constrained and left-aligned so long lines stay comfortable.
 */
export function SettingsPage({
  title,
  description,
  children,
  className,
}: {
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("max-w-3xl", className)}>
      <header className="mb-10 space-y-2">
        <h2 className="font-display text-2xl font-semibold tracking-tight text-foreground">
          {title}
        </h2>
        {description && (
          <p className="max-w-prose text-sm leading-relaxed text-muted-foreground text-balance">
            {description}
          </p>
        )}
      </header>
      <div className="space-y-12">{children}</div>
    </div>
  );
}

/**
 * A labelled, full-width block. The heading is a de-emphasized group label
 * (small, uppercase) so the content below it (a list, a form, a row) stays
 * the focal point. `action` sits at the top-right for counts / reset controls.
 */
export function SettingsSection({
  title,
  description,
  action,
  children,
  className,
}: {
  title?: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("space-y-4", className)}>
      {(title || description || action) && (
        <div className="flex items-end justify-between gap-4">
          <div className="min-w-0 space-y-1">
            {title && (
              <h3 className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                {title}
              </h3>
            )}
            {description && (
              <p className="text-sm text-muted-foreground text-balance">
                {description}
              </p>
            )}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

/**
 * A group of control rows bounded by hairlines, with dividers between rows,
 * the boxless replacement for a bordered card. Wrap one or more `SettingsRow`s.
 */
export function SettingsRows({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "divide-y divide-border border-y border-border",
        className,
      )}
    >
      {children}
    </div>
  );
}

/**
 * A single two-column setting: on the left the label (medium weight) and a
 * muted description; on the right the control. Stacks on narrow screens.
 */
export function SettingsRow({
  label,
  htmlFor,
  description,
  children,
  className,
}: {
  label: ReactNode;
  htmlFor?: string;
  description?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "grid gap-x-8 gap-y-3 py-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,20rem)] sm:items-start",
        className,
      )}
    >
      <div className="space-y-1">
        <label
          htmlFor={htmlFor}
          className="block text-sm font-medium text-foreground"
        >
          {label}
        </label>
        {description && (
          <p className="text-sm leading-relaxed text-muted-foreground text-balance">
            {description}
          </p>
        )}
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

/** Boxless empty state: a centered icon + message bounded by the list hairlines. */
export function SettingsEmpty({
  icon,
  children,
}: {
  icon?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-2 border-y border-border px-6 py-10 text-center">
      {icon && (
        <span className="text-muted-foreground/70 [&_svg]:size-6">{icon}</span>
      )}
      <p className="max-w-xs text-sm text-muted-foreground text-balance">
        {children}
      </p>
    </div>
  );
}
