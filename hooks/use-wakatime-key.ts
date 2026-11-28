import { useSyncExternalStore } from "react";
import { useStored } from "@/hooks/use-stored";
import { wakatimeKeyStore } from "@/lib/wakatime-key";

export function useWakatimeKey() {
  const apiKey = useStored(wakatimeKeyStore).trim();
  const ready = useSyncExternalStore(
    wakatimeKeyStore.subscribe,
    wakatimeKeyStore.isReady,
  );
  return { apiKey, ready, save: wakatimeKeyStore.set };
}
