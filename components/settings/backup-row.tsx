import { type ChangeEvent, useRef } from "react";
import { Download, Upload } from "lucide-react";
import { Button } from "@ui-sdk/react/button";
import { toast } from "@ui-sdk/react/toast";
import { parseBackup, serializeBackup } from "@/lib/backup";
import { settingsStore } from "@/lib/settings";
import { todosStore } from "@/lib/todos";
import { SettingsRow } from "@/components/settings/section";

async function downloadBackup() {
  await Promise.all([settingsStore.hydrate(), todosStore.hydrate()]);
  const text = serializeBackup({
    settings: settingsStore.get(),
    todos: todosStore.get(),
  });
  const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "new-tab-backup.json";
  link.click();
  URL.revokeObjectURL(url);
}

async function restoreBackup(file: File) {
  try {
    const backup = parseBackup(await file.text());
    await settingsStore.set(backup.settings);
    await todosStore.set(backup.todos);
    toast.success("Backup restored.");
  } catch {
    toast.error("Couldn't read that backup file.");
  }
}

export function BackupRow() {
  const fileRef = useRef<HTMLInputElement>(null);

  const pick = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) void restoreBackup(file);
  };

  return (
    <SettingsRow
      label="Backup"
      description="Save settings and tasks to a file, or restore them. API keys are never included."
    >
      <div className="flex flex-wrap gap-2">
        <Button onClick={downloadBackup}>
          <Download aria-hidden="true" /> Export
        </Button>
        <Button onClick={() => fileRef.current?.click()}>
          <Upload aria-hidden="true" /> Import
        </Button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json"
          aria-label="Backup file"
          className="hidden"
          onChange={pick}
        />
      </div>
    </SettingsRow>
  );
}
