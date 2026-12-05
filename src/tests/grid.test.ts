import { describe, expect, it } from "vitest";

import { Grid } from "../domain/grid";

/**
 * Creates a new grid with no scents, sized like the sample's ("5 3").
 * @returns A grid whose upper-right corner is (5, 3).
 */
const grid = () => new Grid({ x: 5, y: 3 });

describe("Grid", () => {
  describe("bounds", () => {
    it("includes both corners (bounds are inclusive)", () => {
      expect(grid().contains({ x: 0, y: 0 })).toBe(true);
      expect(grid().contains({ x: 5, y: 3 })).toBe(true);
    });

    it.each([
      [-1, 0],
      [0, -1],
      [6, 0],
      [0, 4]
    ])("excludes (%i, %i)", (x, y) => {
      expect(grid().contains({ x, y })).toBe(false);
    });

    it("treats a 0 x 0 grid as a single point", () => {
      const tiny = new Grid({ x: 0, y: 0 });
      expect(tiny.contains({ x: 0, y: 0 })).toBe(true);
      expect(tiny.contains({ x: 1, y: 0 })).toBe(false);
    });
  });

  describe("scents", () => {
    it("starts with no scents", () => {
      expect(grid().hasScent({ x: 3, y: 3 })).toBe(false);
    });

    it("remembers a scent by its coordinates, not by object identity", () => {
      const g = grid();
      g.leaveScent({ x: 3, y: 3 });
      expect(g.hasScent({ x: 3, y: 3 })).toBe(true);
    });

    it("only marks the exact point", () => {
      const g = grid();
      g.leaveScent({ x: 3, y: 3 });
      expect(g.hasScent({ x: 2, y: 3 })).toBe(false);
      expect(g.hasScent({ x: 3, y: 2 })).toBe(false);
    });

    it("keeps scents separate between grids", () => {
      const a = grid();
      const b = grid();
      a.leaveScent({ x: 3, y: 3 });
      expect(b.hasScent({ x: 3, y: 3 })).toBe(false);
    });
  });
});
