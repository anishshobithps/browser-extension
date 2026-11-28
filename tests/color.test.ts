import { describe, expect, it } from "vitest";
import { aqiBand, categoricalPalette, colorForLabel } from "@/lib/color";

describe("colors", () => {
  it("are stable OKLCH strings", () => {
    expect(colorForLabel("Rust", "dark")).toBe(colorForLabel("Rust", "dark"));
    expect(colorForLabel("Rust", "dark")).toMatch(/^oklch\(/);
    expect(colorForLabel("Rust", "dark")).not.toBe(colorForLabel("Rust", "light"));
  });

  it("are distinct across a palette", () => {
    expect(new Set(categoricalPalette(6, "light")).size).toBe(6);
  });

  it("band air quality", () => {
    expect(aqiBand(20, "light").label).toBe("Good");
    expect(aqiBand(500, "light").label).toBe("Hazardous");
    expect(aqiBand(undefined, "light").color).toBe("var(--muted-foreground)");
  });
});
