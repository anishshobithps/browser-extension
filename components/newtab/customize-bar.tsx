import { Check, RotateCcw, X } from "lucide-react";
import { cn } from "@/lib/cn";
import type { WidgetType } from "@/lib/widgets";
import { WidgetPicker } from "@/components/newtab/widget-picker";
import { Button } from "@/components/ui/button";

/** The only chrome that exists solely because Customize mode is active — a
 *  floating, self-contained toolbar so the rest of the page stays exactly
 *  the normal dashboard underneath it. */
export function CustomizeBar({
  placed,
  onAdd,
  onRemove,
  onReset,
  onCancel,
  onDone,
  visible,
  narrow,
}: {
  placed: Set<string>;
  onAdd: (type: WidgetType) => void;
  onRemove: (type: string) => void;
  onReset: () => void;
  onCancel: () => void;
  onDone: () => void;
  /** Drives the enter/exit transition — kept mounted a beat past this going
   *  false so the exit actually plays instead of the bar just vanishing. */
  visible: boolean;
  /** Below the grid breakpoint there's nothing to drag or resize, only add,
   *  remove, and configure — said plainly rather than just omitting Reset. */
  narrow?: boolean;
}) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-5 z-50 flex flex-col items-center gap-2 px-4">
      {narrow && (
        <p
          className={cn(
            "rounded-full bg-background/95 px-3 py-1 text-center text-xs text-muted-foreground shadow-sm backdrop-blur transition-[opacity,transform] duration-200 ease-out",
            visible ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0",
          )}
        >
          Rearrange and resize on a wider window.
        </p>
      )}
      <div
        className={cn(
          "pointer-events-auto flex items-center gap-1.5 rounded-full border bg-background/95 p-1.5 pl-3.5 shadow-lg backdrop-blur transition-[opacity,transform] duration-200 ease-out",
          visible ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0",
        )}
      >
        <span className="pr-1 font-display text-xs font-medium text-muted-foreground">
          Customizing
        </span>
        <WidgetPicker placed={placed} onAdd={onAdd} onRemove={onRemove} />
        <Button size="sm" variant="ghost" className="no-drag" onClick={onReset}>
          <RotateCcw /> Reset
        </Button>
        <Button size="sm" variant="ghost" className="no-drag" onClick={onCancel}>
          <X /> Cancel
        </Button>
        <Button size="sm" className="no-drag" onClick={onDone}>
          <Check /> Done
        </Button>
      </div>
    </div>
  );
}
