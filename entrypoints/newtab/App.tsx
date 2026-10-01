import { useCallback, useState } from "react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import { TopBar } from "@/components/newtab/top-bar";
import { Dashboard } from "@/components/newtab/dashboard";
import { EditModeProvider } from "@/components/newtab/edit-mode";
import { WidgetConfigSheet } from "@/components/newtab/widget-config-sheet";

function App() {
  // A live region needs its text to actually change to re-announce, so a
  // repeated message (e.g. two resets in a row) gets a trailing zero-width
  // space toggled on to force the mutation.
  const [announcement, setAnnouncement] = useState("");
  const announce = useCallback((message: string) => {
    setAnnouncement((prev) => (prev === message ? `${message}​` : message));
  }, []);

  return (
    <EditModeProvider onAnnounce={announce}>
      <TooltipProvider delayDuration={200}>
        <div className="relative flex h-[100svh] w-full flex-col overflow-hidden bg-background text-foreground">
          <h1 className="sr-only">New Tab dashboard</h1>
          <div
            role="status"
            aria-live="polite"
            className="sr-only"
          >
            {announcement}
          </div>

          <div className="relative z-10 flex h-full min-h-0 flex-col">
            <div className="shrink-0 border-b border-border">
              <TopBar />
            </div>

            <main className="min-h-0 flex-1 overflow-y-auto p-2 sm:p-3">
              <Dashboard />
            </main>
          </div>
        </div>
        <WidgetConfigSheet />
        <Toaster position="bottom-right" />
      </TooltipProvider>
    </EditModeProvider>
  );
}

export default App;
