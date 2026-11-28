import { useState } from "react";
import { toast } from "@ui-sdk/react/toast";
import { useSettings } from "@/hooks/use-settings";
import {
  SettingsPage,
  SettingsRow,
  SettingsRows,
} from "@/components/settings/section";
import { Button } from "@ui-sdk/react/button";
import { Input } from "@ui-sdk/react/input";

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
          <div className="flex flex-col items-start gap-3">
            <Input
              id="display-name"
              value={name}
              onValueChange={setName}
              onKeyDown={(e) => e.key === "Enter" && dirty && save()}
              placeholder="Your name"
              autoComplete="off"
            />
            <Button onClick={save} disabled={!dirty} data-variant="solid">
              Save
            </Button>
          </div>
        </SettingsRow>
      </SettingsRows>
    </SettingsPage>
  );
}
