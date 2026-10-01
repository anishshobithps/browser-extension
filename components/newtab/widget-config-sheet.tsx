import { WIDGETS } from "@/lib/widgets";
import { useEditMode } from "@/components/newtab/edit-mode";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

/**
 * The in-place configure surface for a widget's own `settings` panel —
 * opened from a widget's "Connect…" call to action, from the Customize
 * frame's Configure button, or from Quick links' pencil. Every call site
 * just needs `configure(type)` from edit-mode context; this renders
 * whichever widget is currently set.
 */
export function WidgetConfigSheet() {
  const { configuring, configure } = useEditMode();
  const def = configuring ? WIDGETS[configuring] : null;
  const Settings = def?.settings;

  return (
    <Sheet open={!!configuring} onOpenChange={(open) => !open && configure(null)}>
      <SheetContent side="right" className="w-full gap-0 sm:max-w-md">
        <SheetHeader className="border-b">
          <SheetTitle className="font-display tracking-tight">
            {def ? `Configure ${def.name}` : "Configure"}
          </SheetTitle>
          <SheetDescription>
            Changes apply immediately and save to this browser.
          </SheetDescription>
        </SheetHeader>
        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          {Settings && <Settings />}
        </div>
      </SheetContent>
    </Sheet>
  );
}
