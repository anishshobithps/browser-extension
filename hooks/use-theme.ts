import { useSyncExternalStore } from "react";
import type { ThemeMode } from "@/lib/color";

/**
 * Tracks the active theme by watching the `dark` class on <html> (set from
 * `prefers-color-scheme` in the new-tab entry). Generated OKLCH colors take a
 * light/dark argument, so they re-derive correctly when the OS theme flips
 * without a reload.
 */
function subscribe(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  return () => observer.disconnect();
}

const getSnapshot = (): ThemeMode =>
  document.documentElement.classList.contains("dark") ? "dark" : "light";

export function useThemeMode(): ThemeMode {
  return useSyncExternalStore(subscribe, getSnapshot, () => "light");
}
