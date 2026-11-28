import { useState } from "react";
import { CheckCircle2, Eye, EyeOff, KeyRound } from "lucide-react";
import { toast } from "@ui-sdk/react/toast";
import { useSettings } from "@/hooks/use-settings";
import { SettingsSection } from "@/components/settings/section";
import { Badge } from "@/components/shared/badge";
import { Button } from "@ui-sdk/react/button";
import { Input } from "@ui-sdk/react/input";
import { InputShell } from "@/components/shared/input-shell";

/** The WakaTime API key form. Content-only (no page title) so it can sit
 *  inside the Widgets settings row or the new-tab configure sheet. */
export function WakatimeConfig() {
  const { settings, update } = useSettings();
  const [key, setKey] = useState(settings.wakatimeApiKey);
  const [show, setShow] = useState(false);
  const connected = settings.wakatimeApiKey.trim().length > 0;

  const save = () => {
    update({ ...settings, wakatimeApiKey: key.trim() });
    toast.success(key.trim() ? "WakaTime API key saved." : "API key cleared.");
  };

  const clear = () => {
    setKey("");
    update({ ...settings, wakatimeApiKey: "" });
    toast("API key cleared.");
  };

  return (
    <SettingsSection
      title="API key"
      description="Stored only in this browser and sent directly to WakaTime."
      action={
        connected ? (
          <Badge className="text-brand-text">
            <CheckCircle2 className="size-3" /> Connected
          </Badge>
        ) : null
      }
    >
      <div className="max-w-lg space-y-3">
        <InputShell className="pe-1">
          <KeyRound aria-hidden="true" />
          <Input
            type={show ? "text" : "password"}
            value={key}
            onValueChange={setKey}
            placeholder="waka_xxxxxxxx-xxxx-xxxx"
            aria-label="API key"
            autoComplete="off"
            spellCheck={false}
            className="font-mono text-foreground"
          />
          <Button
            data-variant="ghost"
            data-size="xs"
            onClick={() => setShow((s) => !s)}
            aria-label={show ? "Hide key" : "Show key"}
          >
            {show ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
          </Button>
        </InputShell>
        <p className="text-xs text-muted-foreground">
          Find it at{" "}
          <a
            href="https://wakatime.com/settings/api-key"
            target="_blank"
            rel="noopener noreferrer"
            className="text-brand-text underline underline-offset-2"
          >
            wakatime.com/settings/api-key
          </a>
          .
        </p>
        <div className="flex justify-end gap-2 pt-1">
          <Button
            onClick={clear}
            disabled={!connected && !key}
          >
            Clear
          </Button>
          <Button data-variant="solid" onClick={save}>
            Save
          </Button>
        </div>
      </div>
    </SettingsSection>
  );
}
