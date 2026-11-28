import { useStored } from "@/hooks/use-stored";
import { settingsStore } from "@/lib/settings";

export function useSettings() {
  const settings = useStored(settingsStore);
  return { settings, update: settingsStore.set };
}
