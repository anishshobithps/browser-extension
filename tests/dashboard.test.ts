import { describe, expect, it } from "vitest";
import { addWidget, DEFAULT_LAYOUT, nudge, resizeItem } from "@/lib/dashboard";

const item = (layout: typeof DEFAULT_LAYOUT, id: string) =>
  layout.find((it) => it.i === id)!;

describe("dashboard layout", () => {
  it("clamps moves to the grid", () => {
    expect(nudge(DEFAULT_LAYOUT, "news", -1, 0)).toBe(DEFAULT_LAYOUT);
    expect(item(nudge(DEFAULT_LAYOUT, "github", 1, 0), "github").x).toBe(7);
  });

  it("clamps resizes to widget limits", () => {
    const limits = { minW: 3, minH: 5 };
    expect(resizeItem(DEFAULT_LAYOUT, "todo", -1, 0, limits)).toBe(DEFAULT_LAYOUT);
    expect(item(resizeItem(DEFAULT_LAYOUT, "todo", 0, 2, limits), "todo").h).toBe(7);
  });

  it("adds each widget once, below the rest", () => {
    const layout = addWidget([], "todo", { w: 3, h: 5 });
    expect(addWidget(layout, "todo", { w: 3, h: 5 })).toBe(layout);
    expect(item(addWidget(layout, "news", { w: 6, h: 5 }), "news").y).toBe(5);
  });
});
