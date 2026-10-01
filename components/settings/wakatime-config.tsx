import { useState } from "react";
import { CheckCircle2, Eye, EyeOff, KeyRound } from "lucide-react";
import { toast } from "sonner";
import { useSettings } from "@/hooks/use-settings";
import { SettingsSection } from "@/components/settings/section";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";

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
          <Badge variant="secondary" className="gap-1 text-brand-text">
            <CheckCircle2 className="size-3" /> Connected
          </Badge>
        ) : null
      }
    >
      <div className="max-w-lg space-y-3">
        <Label htmlFor="waka-key" className="sr-only">
          API key
        </Label>
        <InputGroup>
          <InputGroupAddon>
            <KeyRound className="text-muted-foreground" />
          </InputGroupAddon>
          <InputGroupInput
            id="waka-key"
            type={show ? "text" : "password"}
            value={key}
            onChange={(e) => setKey(e.target.value)}
            placeholder="waka_xxxxxxxx-xxxx-xxxx"
            autoComplete="off"
            spellCheck={false}
            className="font-mono"
          />
          <InputGroupAddon align="inline-end">
            <InputGroupButton
              onClick={() => setShow((s) => !s)}
              aria-label={show ? "Hide key" : "Show key"}
            >
              {show ? <EyeOff /> : <Eye />}
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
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
            variant="outline"
            size="sm"
            onClick={clear}
            disabled={!connected && !key}
          >
            Clear
          </Button>
          <Button size="sm" onClick={save}>
            Save
          </Button>
        </div>
      </div>
    </SettingsSection>
  );
}
