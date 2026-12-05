import { describe, expect, it } from "vitest";
import { turnLeft, turnRight } from "../domain/orientation";
import type { Orientation } from "../domain/types";

const ALL: Orientation[] = ["N", "E", "S", "W"];

describe("turnLeft", () => {
  it.each<[Orientation, Orientation]>([
    ["N", "W"],
    ["W", "S"],
    ["S", "E"],
    ["E", "N"],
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
    ["W", "N"],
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
