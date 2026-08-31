import { useState } from "react";
import { toast } from "sonner";
import { useSettings } from "@/hooks/use-settings";
import {
  SettingsPage,
  SettingsRow,
  SettingsRows,
} from "@/components/settings/section";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function GeneralSettings() {
  const { settings, update } = useSettings();
  const [name, setName] = useState(settings.displayName);
  const dirty = name.trim() !== settings.displayName;

  const save = () => {
    const trimmed = name.trim();
    setName(trimmed);
    update({ ...settings, displayName: trimmed });
    toast.success(trimmed ? `Hello, ${trimmed}.` : "Name cleared.");
  };

  return (
    <SettingsPage
      title="General"
      description="Personalize your new tab. Everything here is stored only in this browser."
    >
      <SettingsRows>
        <SettingsRow
          label="Display name"
          htmlFor="display-name"
          description="Used in the greeting (“Good morning, …”). Leave it blank to greet without a name."
        >
          <div className="space-y-3">
            <Input
              id="display-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && dirty && save()}
              placeholder="Your name"
              autoComplete="off"
            />
            <Button onClick={save} disabled={!dirty} size="sm">
              Save
            </Button>
          </div>
        </SettingsRow>
      </SettingsRows>
    </SettingsPage>
  );
}
