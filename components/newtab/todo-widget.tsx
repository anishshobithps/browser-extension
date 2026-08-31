import { type FormEvent, useEffect, useState } from "react";
import { ListTodo, Plus, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { ScrollFade } from "@/components/newtab/scroll-fade";
import { WidgetCard, WidgetHeader, WidgetBody } from "@/components/newtab/widget-card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";

interface Todo {
  id: string;
  text: string;
  done: boolean;
}

const KEY = "newtab:todos:v1";

function load(): Todo[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Todo[]) : [];
  } catch {
    return [];
  }
}

export function TodoWidget({ className }: { className?: string }) {
  const [todos, setTodos] = useState<Todo[]>(load);
  const [text, setText] = useState("");

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(todos));
  }, [todos]);

  const add = (e: FormEvent) => {
    e.preventDefault();
    const value = text.trim();
    if (!value) return;
    setTodos((t) => [
      { id: crypto.randomUUID(), text: value, done: false },
      ...t,
    ]);
    setText("");
  };

  const toggle = (id: string) =>
    setTodos((t) => t.map((x) => (x.id === id ? { ...x, done: !x.done } : x)));
  const remove = (id: string) =>
    setTodos((t) => t.filter((x) => x.id !== id));

  const remaining = todos.filter((t) => !t.done).length;

  return (
    <WidgetCard className={className}>
      <WidgetHeader
        icon={<ListTodo />}
        title="Tasks"
        action={
          <span className="font-mono text-xs text-muted-foreground tabular-nums">
            {remaining} left
          </span>
        }
      />
      <WidgetBody>
        <form onSubmit={add} className="shrink-0 px-4 pt-3 pb-2">
          <InputGroup>
            <InputGroupInput
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Add a task…"
            />
            <InputGroupAddon align="inline-end">
              <InputGroupButton type="submit" aria-label="Add task">
                <Plus />
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </form>

        {todos.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 py-8 text-center">
            <ListTodo className="size-8 text-muted-foreground/40" />
            <div className="space-y-1">
              <p className="font-display text-sm font-semibold tracking-tight">
                All clear
              </p>
              <p className="text-balance text-xs text-muted-foreground">
                Add a task above to start your list.
              </p>
            </div>
          </div>
        ) : (
          <ScrollFade>
            <ul className="px-2 pb-1">
              {todos.map((todo) => (
                <li
                  key={todo.id}
                  className="group flex items-center gap-2.5 rounded-md px-2 py-1.5 hover:bg-accent"
                >
                  <Checkbox
                    checked={todo.done}
                    onCheckedChange={() => toggle(todo.id)}
                    aria-label={todo.done ? "Mark undone" : "Mark done"}
                  />
                  <span
                    className={cn(
                      "min-w-0 flex-1 truncate text-sm",
                      todo.done && "text-muted-foreground line-through",
                    )}
                  >
                    {todo.text}
                  </span>
                  <Button
                    variant="outline"
                    size="icon-xs"
                    onClick={() => remove(todo.id)}
                    aria-label="Delete task"
                    className="shrink-0 opacity-0 transition-opacity group-hover:opacity-100 hover:text-destructive"
                  >
                    <X />
                  </Button>
                </li>
              ))}
            </ul>
          </ScrollFade>
        )}
      </WidgetBody>
    </WidgetCard>
  );
}
