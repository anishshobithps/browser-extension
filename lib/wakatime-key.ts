import { createSyncedStore } from "./synced-store";

export const wakatimeKeyStore = createSyncedStore(
  "newtab:wakatime-key",
  (raw) => (typeof raw === "string" ? raw : ""),
  { mirror: false },
);
