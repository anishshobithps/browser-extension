import { readLocal, writeLocal } from "./local";
import { SETTINGS_KEY } from "./settings";
import { wakatimeKeyStore } from "./wakatime-key";

export async function moveLegacyApiKey(): Promise<void> {
  const raw = readLocal(SETTINGS_KEY) as { wakatimeApiKey?: unknown } | null;
  const apiKey = raw?.wakatimeApiKey;
  if (typeof apiKey !== "string") return;
  if (apiKey) await wakatimeKeyStore.set(apiKey);
  const { wakatimeApiKey: _moved, ...rest } = readLocal(SETTINGS_KEY) as Record<
    string,
    unknown
  >;
  writeLocal(SETTINGS_KEY, rest);
}
