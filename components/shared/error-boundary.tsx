import { Component, type ErrorInfo, type ReactNode } from "react";
import { TriangleAlert } from "lucide-react";

interface Props {
  children: ReactNode;
  /** Rendered in place of the subtree when a descendant throws while rendering. */
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
}

/**
 * Calm default shown when no `fallback` is supplied, a quiet empty state
 * instead of a blank void: one muted icon, one clear line.
 */
function DefaultFallback() {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center gap-2 p-6 text-center"
    >
      <TriangleAlert className="size-5 text-muted-foreground" />
      <p className="text-balance text-sm text-muted-foreground">
        Something went wrong here. Reload the tab to try again.
      </p>
    </div>
  );
}

/**
 * Isolates a subtree so a render-time throw shows a fallback instead of
 * unmounting the whole React root. Each widget gets its own, so one bad
 * widget (e.g. a stale/malformed cache entry) can't blank the entire page.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Widget failed to render:", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) return this.props.fallback ?? <DefaultFallback />;
    return this.props.children;
  }
}
