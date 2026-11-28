import { parseSettings, type Settings } from "./settings";
import { parseTodos, type Todo } from "./todos";

const BACKUP_APP = "new-tab";
const BACKUP_VERSION = 1;

export interface Backup {
  settings: Settings;
  todos: Todo[];
}

export function serializeBackup(backup: Backup): string {
  return JSON.stringify(
    { app: BACKUP_APP, version: BACKUP_VERSION, ...backup },
    null,
    2,
  );
}

export function parseBackup(text: string): Backup {
  const raw = JSON.parse(text);
  if (raw?.app !== BACKUP_APP || raw.version !== BACKUP_VERSION) {
    throw new Error("Not a New Tab backup file.");
  }
  return { settings: parseSettings(raw.settings), todos: parseTodos(raw.todos) };
}
