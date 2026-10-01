import { useId, type KeyboardEvent } from "react";
import { GripVertical, Settings2, X } from "lucide-react";
import { WIDGETS, type WidgetType } from "@/lib/widgets";
import { useEditMode } from "@/components/newtab/edit-mode";
import { Button } from "@/components/ui/button";

interface WidgetFrameProps {
  type: WidgetType;
  onRemove: () => void;
  onNudge: (dx: number, dy: number) => void;
  onResizeKey: (dw: number, dh: number) => void;
  /** Set while this widget is being dragged to a new size, for the live
   *  `w×h` readout near the resize handle. */
  resizeReadout?: { w: number; h: number } | null;
}

const ARROW_DELTA: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

/**
 * Customize-mode chrome for one placed widget. The ring/label layer stays
 * `pointer-events-none` — pointer drags and RGL's own resize handle keep
 * working exactly as they did before this existed — but it's still in the
 * tab order and reads key presses, since keyboard focus needs no pointer
 * events. That one element is also the keyboard equivalent of drag-and-drop:
 * arrow keys move, Shift+arrow keys resize, Delete removes. Only the two
 * small buttons opt back in to pointer input, via `.no-drag`.
 */
export function WidgetFrame({
  type,
  onRemove,
  onNudge,
  onResizeKey,
  resizeReadout,
}: WidgetFrameProps) {
  const def = WIDGETS[type];
  const { configure } = useEditMode();
  const descId = useId();

  const onKeyDown = (e: KeyboardEvent) => {
    const delta = ARROW_DELTA[e.key];
    if (delta) {
      e.preventDefault();
      if (e.shiftKey) onResizeKey(delta[0], delta[1]);
      else onNudge(delta[0], delta[1]);
      return;
    }
    if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault();
      onRemove();
    }
  };

  return (
    <>
      <div
        role="group"
        aria-roledescription="widget"
        aria-label={def.name}
        aria-describedby={descId}
        tabIndex={0}
        onKeyDown={onKeyDown}
        data-slot="widget-frame-ring"
        className="pointer-events-none absolute inset-0 rounded-xl bg-brand/[0.04] ring-2 ring-brand/40 focus:outline-none focus-visible:ring-[3px] focus-visible:ring-brand"
      >
        <span id={descId} className="sr-only">
          Arrow keys move {def.name}. Hold Shift and press an arrow key to
          resize it. Press Delete to remove it.
        </span>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1.5 left-1.5 z-10 flex max-w-[65%] items-center gap-1 rounded-md bg-background/90 px-1.5 py-1 text-xs font-medium text-foreground shadow-sm backdrop-blur"
      >
        <GripVertical className="size-3.5 shrink-0 text-muted-foreground" />
        <span className="truncate">{def.name}</span>
      </div>

      <div className="no-drag absolute top-1.5 right-1.5 z-10 flex items-center gap-1">
        {def.settings && (
          <Button
            type="button"
            variant="outline"
            size="icon-xs"
            className="bg-background"
            onClick={() => configure(type)}
            aria-label={`Configure ${def.name}`}
          >
            <Settings2 />
          </Button>
        )}
        <Button
          type="button"
          variant="outline"
          size="icon-xs"
          className="bg-background text-muted-foreground hover:text-destructive"
          onClick={onRemove}
          aria-label={`Remove ${def.name}`}
        >
          <X />
        </Button>
      </div>

      {resizeReadout && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-7 bottom-1.5 z-10 rounded-md bg-background/90 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground tabular-nums shadow-sm backdrop-blur"
        >
          {resizeReadout.w}×{resizeReadout.h}
        </div>
      )}
    </>
  );
}
