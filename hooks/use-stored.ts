import { useSyncExternalStore } from "react";
import type { SyncedStore } from "@/lib/synced-store";

export function useStored<T>(store: SyncedStore<T>): T {
  return useSyncExternalStore(store.subscribe, store.get);
}
