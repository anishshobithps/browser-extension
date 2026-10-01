import { type FormEvent, useEffect, useState } from "react";
import { ListTodo, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/cn";
import { ScrollFade } from "@/components/newtab/scroll-fade";
import { WidgetCard, WidgetHeader, WidgetBody, WidgetMessage } from "@/components/newtab/widget-card";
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

  const remove = (id: string) => {
    const removed = todos.find((t) => t.id === id);
    setTodos((t) => t.filter((x) => x.id !== id));
    if (!removed) return;
    toast("Task removed.", {
      action: {
        label: "Undo",
        onClick: () => setTodos((t) => [removed, ...t]),
      },
    });
  };

  const remaining = todos.filter((t) => !t.done).length;

  return (
    <WidgetCard className={className}>
      <WidgetHeader
        icon={<ListTodo />}
        title="Tasks"
        meta={todos.length > 0 ? `${remaining} left` : undefined}
      />
      <WidgetBody>
        <form onSubmit={add} className="shrink-0 px-4 pt-1 pb-3">
          <InputGroup>
            <InputGroupInput
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Add a task…"
              aria-label="Add a task"
            />
            <InputGroupAddon align="inline-end">
              <InputGroupButton type="submit" aria-label="Add task">
                <Plus />
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </form>

        {todos.length === 0 ? (
          <WidgetMessage
            icon={<ListTodo />}
            title="All clear"
            description="Add a task above to start your list."
          />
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
                    aria-label={todo.done ? `Mark "${todo.text}" as not done` : `Mark "${todo.text}" as done`}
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
                    aria-label={`Delete "${todo.text}"`}
                    className="shrink-0 opacity-0 transition-opacity duration-150 ease-out group-hover:opacity-100 group-focus-within:opacity-100 hover:text-destructive focus-visible:opacity-100"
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
