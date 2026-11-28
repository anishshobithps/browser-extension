import type { ComponentType } from "react";
import { Plus, Settings } from "lucide-react";
import { openNewTab } from "@/lib/open-newtab";
import { openOptions } from "@/lib/open-options";
import { LogoIcon } from "@/components/shared/logo-icon";
import { Button } from "@ui-sdk/react/button";
import { Separator } from "@ui-sdk/react/separator";

interface Action {
  label: string;
  hint: string;
  Icon: ComponentType<{ className?: string }>;
  onClick: () => void;
}

const actions: Action[] = [
  {
    label: "Open new tab",
    hint: "Jump to your dashboard",
    Icon: Plus,
    onClick: openNewTab,
  },
  {
    label: "Settings",
    hint: "Widgets, quick links, bangs, WakaTime",
    Icon: Settings,
    onClick: () => openOptions(),
  },
];

function App() {
  return (
    <div className="w-[300px] bg-background text-foreground">
      <header className="flex items-center gap-3 px-4 pt-4 pb-3">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border bg-card">
          <LogoIcon size={26} />
        </div>
        <div className="min-w-0">
          <p className="truncate font-display text-sm font-semibold leading-tight tracking-tight">
            New Tab
          </p>
          <p className="truncate text-xs text-muted-foreground">
            A customizable dashboard
          </p>
        </div>
      </header>

      <Separator decorative />

      <nav className="flex flex-col gap-1 p-2">
        {actions.map(({ label, hint, Icon, onClick }) => (
          <Button
            key={label}
            data-variant="ghost"
            onClick={onClick}
            className="group h-auto justify-start gap-3 rounded-lg px-3 py-2.5 text-start font-normal"
          >
            <Icon className="size-5 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground" />
            <span className="flex min-w-0 flex-col items-start gap-0.5">
              <span className="text-sm font-medium leading-tight text-foreground">
                {label}
              </span>
              <span className="text-xs leading-snug text-muted-foreground">
                {hint}
              </span>
            </span>
          </Button>
        ))}
      </nav>
    </div>
  );
}

export default App;
