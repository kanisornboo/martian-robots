import { describe, expect, it } from "vitest";

import { InputError } from "../errors";
import { parseMission } from "../parser";
import { plan } from "./helpers";

// The brief's sample, exactly as given: no blank lines between robots.
const SAMPLE = `5 3
1 1 E
RFRFRFRF
3 2 N
FRRFLLFFRRFLL
0 3 W
LLFFFLFLFL
`;

/**
 * Asserts that parsing the input fails with an InputError on the given line.
 * @param input The input text to parse.
 * @param line The 1-based line number the error should name.
 * @param message A pattern the error message should match.
 */
function expectInputError(input: string, line: number, message: RegExp): void {
  let caught: unknown;
  try {
    parseMission(input);
  } catch (error) {
    caught = error;
  }
  expect(caught).toBeInstanceOf(InputError);
  expect((caught as InputError).line).toBe(line);
  expect((caught as InputError).message).toMatch(message);
}

describe("parseMission: valid input", () => {
  it("parses the sample input", () => {
    expect(parseMission(SAMPLE)).toEqual({
      upperRight: { x: 5, y: 3 },
      robots: [
        plan(1, 1, "E", "RFRFRFRF"),
        plan(3, 2, "N", "FRRFLLFFRRFLL"),
        plan(0, 3, "W", "LLFFFLFLFL")
      ]
    });
  });

  it("copes with Windows line endings, extra spaces and blank lines between robots", () => {
    const input = "5 3\r\n\r\n  1   1  E \r\nRF\r\n\r\n2 2 N\r\nL\r\n";
    expect(parseMission(input).robots).toEqual([
      plan(1, 1, "E", "RF"),
      plan(2, 2, "N", "L")
    ]);
  });

  it("accepts a grid with no robots", () => {
    expect(parseMission("5 3\n")).toEqual({
      upperRight: { x: 5, y: 3 },
      robots: []
    });
  });

  it("accepts the maximum coordinate of 50 and instructions of 99 characters", () => {
    const mission = parseMission(`50 50\n50 50 N\n${"L".repeat(99)}\n`);
    expect(mission.upperRight).toEqual({ x: 50, y: 50 });
    expect(mission.robots[0]!.instructions).toHaveLength(99);
  });

  it("accepts instructions for a newly registered command", () => {
    const mission = parseMission(
      "5 3\n1 1 N\nFB\n",
      new Set(["L", "R", "F", "B"])
    );
    expect(mission.robots[0]!.instructions).toBe("FB");
  });
});

describe("parseMission: invalid input (fails loudly with the line number)", () => {
  it("rejects empty input", () => expectInputError("", 1, /grid/i));

  it.each([
    ["one number", "5\n", /grid/i],
    ["three numbers", "5 3 1\n", /grid/i],
    ["a negative", "-1 3\n", /whole number/i],
    ["a decimal", "5.5 3\n", /whole number/i],
    ["letters", "five 3\n", /whole number/i],
    ["a coordinate over 50", "51 3\n", /50/]
  ])("rejects a grid line with %s", (_case, input, message) =>
    expectInputError(input, 1, message)
  );

  it("rejects a robot with no orientation", () =>
    expectInputError("5 3\n1 1\nF\n", 2, /position/i));

  it("rejects an unknown orientation", () =>
    expectInputError("5 3\n1 1 X\nF\n", 2, /orientation/i));

  it("rejects a lowercase orientation", () =>
    expectInputError("5 3\n1 1 n\nF\n", 2, /orientation/i));

  it("rejects a robot that starts outside the grid", () =>
    expectInputError("5 3\n6 1 N\nF\n", 2, /outside the grid/i));

  it("rejects a robot position with no instruction line after it", () =>
    expectInputError("5 3\n1 1 E\nF\n2 2 N\n", 4, /instruction/i));

  it("rejects a robot whose instruction line is missing between robots", () =>
    expectInputError("5 3\n1 1 E\n2 2 N\nF\n", 2, /no instruction line/i));

  it.each([
    ["instructions", "5 3\nFFRL\n"],
    ["a position with an extra field", "5 3\n1 1 E F\n"]
  ])(
    "reports %s where a robot position should be as a bad position, even on the last line",
    (_case, input) => expectInputError(input, 2, /expected robot position/i)
  );

  it("rejects an unknown instruction", () =>
    expectInputError("5 3\n1 1 E\nFXF\n", 3, /unknown instruction 'X'/i));

  it("rejects instructions of 100 characters or more", () =>
    expectInputError(`5 3\n1 1 E\n${"F".repeat(100)}\n`, 3, /100/));

  it("reports the real line number even after blank lines", () =>
    expectInputError("5 3\n\n\n1 1 E\nFQ\n", 5, /unknown instruction 'Q'/i));
});
