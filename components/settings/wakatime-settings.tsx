import { SettingsPage } from "@/components/settings/section";
import { WakatimeConfig } from "@/components/settings/wakatime-config";

export function WakatimeSettings() {
  return (
    <SettingsPage
      title="WakaTime"
      description="Show your coding activity on the new tab, using your own WakaTime API key."
    >
      <WakatimeConfig />
    </SettingsPage>
  );
}
