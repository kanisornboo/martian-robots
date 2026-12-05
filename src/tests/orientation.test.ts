import { describe, expect, it } from "vitest";
import { stepFor, turnLeft, turnRight } from "../domain/orientation";
import type { Orientation, Position } from "../domain/types";

const ALL: Orientation[] = ["N", "E", "S", "W"];

describe("turnLeft", () => {
  it.each<[Orientation, Orientation]>([
    ["N", "W"],
    ["W", "S"],
    ["S", "E"],
    ["E", "N"]
  ])("turns %s to %s", (from, to) => {
    expect(turnLeft(from)).toBe(to);
  });

  it.each(ALL)("returns to %s after four left turns", (start) => {
    expect(turnLeft(turnLeft(turnLeft(turnLeft(start))))).toBe(start);
  });
});

describe("turnRight", () => {
  it.each<[Orientation, Orientation]>([
    ["N", "E"],
    ["E", "S"],
    ["S", "W"],
    ["W", "N"]
  ])("turns %s to %s", (from, to) => {
    expect(turnRight(from)).toBe(to);
  });

  it.each(ALL)("returns to %s after four right turns", (start) => {
    expect(turnRight(turnRight(turnRight(turnRight(start))))).toBe(start);
  });
});

describe("turnLeft and turnRight", () => {
  it.each(ALL)("undo each other starting from %s", (start) => {
    expect(turnRight(turnLeft(start))).toBe(start);
    expect(turnLeft(turnRight(start))).toBe(start);
  });
});

describe("stepFor", () => {
  it.each<[Orientation, Position]>([
    ["N", { x: 0, y: 1 }],
    ["E", { x: 1, y: 0 }],
    ["S", { x: 0, y: -1 }],
    ["W", { x: -1, y: 0 }]
  ])("steps %s by %o", (orientation, step) => {
    expect(stepFor(orientation)).toEqual(step);
  });

  it.each(ALL)("moves exactly one grid point facing %s", (orientation) => {
    const { x, y } = stepFor(orientation);
    expect(Math.abs(x) + Math.abs(y)).toBe(1);
  });

  it.each(ALL)(
    "steps in the opposite direction after turning around from %s",
    (orientation) => {
      const forward = stepFor(orientation);
      const back = stepFor(turnRight(turnRight(orientation)));
      expect(back).toEqual({ x: 0 - forward.x, y: 0 - forward.y });
    }
  );
});
