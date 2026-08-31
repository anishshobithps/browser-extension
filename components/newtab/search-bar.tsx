import { type FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { CornerDownLeft, Search } from "lucide-react";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useSettings } from "@/hooks/use-settings";
import type { Bang } from "@/lib/settings";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";

function matchBang(input: string, bangs: Bang[]): Bang | null {
  const first = input.trimStart().split(" ")[0]?.toLowerCase();
  if (!first) return null;
  return bangs.find((b) => b.prefix.toLowerCase() === first) ?? null;
}

function resolve(input: string, bangs: Bang[]): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  const bang = matchBang(trimmed, bangs);
  if (bang) {
    const query = trimmed.slice(bang.prefix.length).trim();
    if (query) return bang.url.replace("%s", encodeURIComponent(query));
  }
  return `https://www.google.com/search?q=${encodeURIComponent(trimmed)}`;
}

export function SearchBar() {
  const { settings } = useSettings();
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const isWide = useMediaQuery("(min-width: 640px)");
  const activeBang = useMemo(
    () => matchBang(value, settings.bangs),
    [value, settings.bangs],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const el = document.activeElement;
      const typing =
        el instanceof HTMLInputElement ||
        el instanceof HTMLTextAreaElement ||
        (el as HTMLElement | null)?.isContentEditable;
      if (typing) return;
      e.preventDefault();
      inputRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const url = resolve(value, settings.bangs);
    if (url) window.location.assign(url);
  };

  return (
    <form onSubmit={submit} className="w-full max-w-xl min-w-0">
      <InputGroup className="h-9 rounded-full bg-muted/40 sm:h-10">
        <InputGroupAddon>
          <Search className="text-muted-foreground" />
        </InputGroupAddon>
        <InputGroupInput
          ref={inputRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          spellCheck={false}
          autoComplete="off"
          placeholder={
            isWide ? "Search the web…  try gh · npm · mdn" : "Search the web…"
          }
          aria-label="Search"
        />
        <InputGroupAddon align="inline-end">
          {activeBang ? (
            <span className="rounded-full bg-brand/15 px-2 py-0.5 font-mono text-[10px] text-brand-text">
              {activeBang.label}
            </span>
          ) : value ? (
            <kbd className="inline-flex items-center rounded border px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
              <CornerDownLeft className="size-3" />
            </kbd>
          ) : (
            <span className="font-mono text-[10px] text-muted-foreground">/</span>
          )}
        </InputGroupAddon>
      </InputGroup>
    </form>
  );
}
