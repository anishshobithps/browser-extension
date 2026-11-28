import { QuickLinksConfig } from "@/components/settings/quicklinks-config";
import { SettingsPage } from "@/components/settings/section";

export function QuickLinksSettings() {
  return (
    <SettingsPage
      title="Quick Links"
      description="Shortcuts shown in the Quick Links widget on your new tab. Known sites get their brand icon automatically. Everything else shows a monogram."
    >
      <QuickLinksConfig />
    </SettingsPage>
  );
}
