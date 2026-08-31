import { TooltipProvider } from "@/components/ui/tooltip";
import { TopBar } from "@/components/newtab/top-bar";
import { Dashboard } from "@/components/newtab/dashboard";
import { EditModeProvider } from "@/components/newtab/edit-mode";

function App() {
  return (
    <EditModeProvider>
      <TooltipProvider delayDuration={200}>
        <div className="relative flex h-[100svh] w-full flex-col overflow-hidden bg-background text-foreground">
          <div className="pointer-events-none absolute inset-0 z-0 bg-[linear-gradient(to_right,var(--grid-line)_1px,transparent_1px),linear-gradient(to_bottom,var(--grid-line)_1px,transparent_1px)] bg-size-[64px_64px]" />

          <div className="relative z-10 flex h-full min-h-0 flex-col">
            <div className="shrink-0 border-b border-border">
              <TopBar />
            </div>

            <main className="min-h-0 flex-1 overflow-y-auto p-2 sm:p-3">
              <Dashboard />
            </main>
          </div>
        </div>
      </TooltipProvider>
    </EditModeProvider>
  );
}

export default App;
