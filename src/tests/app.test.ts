import { describe, expect, it } from "vitest";

import { InputError } from "../errors";
import { run } from "../app";

describe("run (end to end)", () => {
  it("turns the brief's sample input into the sample output", () => {
    // Exactly as the brief gives it: no blank lines between robots.
    const input = [
      "5 3",
      "1 1 E",
      "RFRFRFRF",
      "3 2 N",
      "FRRFLLFFRRFLL",
      "0 3 W",
      "LLFFFLFLFL"
    ].join("\n");

    expect(run(input)).toBe(["1 1 E", "3 3 N LOST", "2 3 S"].join("\n"));
  });

  it("lets parser errors through to the caller", () => {
    expect(() => run("5 3\n1 1 E\nRFX\n")).toThrow(InputError);
  });
});
