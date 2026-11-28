import { createSyncedStore } from "./synced-store";

export interface Todo {
  id: string;
  text: string;
  done: boolean;
}

function isTodo(value: unknown): value is Todo {
  const todo = value as Partial<Todo> | null;
  return (
    typeof todo?.id === "string" &&
    typeof todo.text === "string" &&
    typeof todo.done === "boolean"
  );
}

export function parseTodos(raw: unknown): Todo[] {
  return Array.isArray(raw) ? raw.filter(isTodo) : [];
}

export const todosStore = createSyncedStore("newtab:todos:v1", parseTodos);
