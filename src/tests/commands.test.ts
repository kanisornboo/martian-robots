import { COMMANDS, forward, left, right } from "./../commands";
import { describe, expect, it } from "vitest";

import { robotAt } from "./helpers.js";

describe("commands", () => {
  it("L turns left without moving", () => {
    expect(left(robotAt(2, 2, "N"))).toEqual(robotAt(2, 2, "W"));
  });

  it("R turns right without moving", () => {
    expect(right(robotAt(2, 2, "N"))).toEqual(robotAt(2, 2, "E"));
  });

  it.each([
    ["N", 2, 3],
    ["E", 3, 2],
    ["S", 2, 1],
    ["W", 1, 2]
  ] as const)(
    "F facing %s moves to (%i, %i) and keeps its orientation",
    (orientation, x, y) => {
      expect(forward(robotAt(2, 2, orientation))).toEqual(
        robotAt(x, y, orientation)
      );
    }
  );

  it("knows nothing about the grid: F proposes an off-grid position without complaint", () => {
    expect(forward(robotAt(0, 0, "S"))).toEqual(robotAt(0, -1, "S"));
  });

  it("returns a new state and leaves the original untouched", () => {
    const robot = robotAt(2, 2, "N");
    const moved = forward(robot);
    expect(moved).not.toBe(robot);
    expect(robot).toEqual(robotAt(2, 2, "N"));
  });

  it("registers exactly L, R and F", () => {
    expect([...COMMANDS.keys()].sort()).toEqual(["F", "L", "R"]);
  });
});
