import type { Mission, Position, RobotPlan } from "./domain/types";

import { COMMANDS } from "./commands";
import { InputError } from "./errors";
import { isOrientation } from "./domain/orientation";

/** The largest value the brief allows for any coordinate. */
export const MAX_COORDINATE = 50;

/** The longest instruction string allowed: the brief says "less than 100 characters". */
export const MAX_INSTRUCTION_LENGTH = 99;

/** A non-blank input line, trimmed, with its line number for error messages. */
interface Line {
  readonly text: string;
  /** 1-based, counting blank lines, so it matches what the user sees in an editor. */
  readonly number: number;
}

/**
 * Parses the full mission input: the grid size, then a position line and an
 * instruction line for each robot.
 *
 * Relaxed about layout (blank lines, extra spaces, CRLF), strict about content:
 * anything that doesn't match the brief is rejected with an InputError.
 * @param input The whole input text.
 * @param validInstructions The instruction letters to accept. Defaults to the
 * letters in COMMANDS, so a newly registered command is accepted with no change here.
 * @returns The grid's upper-right corner and every robot's plan, in input order.
 * @throws InputError on the first line that doesn't match the brief, naming that line.
 */
export function parseMission(
  input: string,
  validInstructions: ReadonlySet<string> = new Set(COMMANDS.keys())
): Mission {
  const lines: Line[] = input
    .split(/\r?\n/)
    .map((text, index) => ({ text: text.trim(), number: index + 1 }))
    .filter((line) => line.text.length > 0);

  const [gridLine, ...robotLines] = lines;
  if (!gridLine) {
    throw new InputError("Missing grid size", 1);
  }

  const upperRight = parseGrid(gridLine);
  const robots: RobotPlan[] = [];

  for (let i = 0; i < robotLines.length; i += 2) {
    const positionLine = robotLines[i]!;
    const instructionLine = robotLines[i + 1];
    // Check the position first, so a line that isn't a position at all is
    // reported as such, not as a position missing its instructions.
    const start = parseStart(positionLine, upperRight);
    // If the next line looks like another robot's position, the instruction
    // line was left out. Say so, rather than "Unknown instruction '2'".
    if (!instructionLine || looksLikePosition(instructionLine)) {
      throw new InputError(
        "Robot position has no instruction line after it",
        positionLine.number
      );
    }
    robots.push({
      start,
      instructions: parseInstructions(instructionLine, validInstructions)
    });
  }

  return { upperRight, robots };
}

/**
 * Checks whether a line has the shape of a robot position: two numbers and a word.
 * Used to spot a missing instruction line, since a valid one never contains spaces.
 * @param line The line to check.
 * @returns true if the line looks like a position; it may still be an invalid one.
 */
function looksLikePosition(line: Line): boolean {
  return /^\d+\s+\d+\s+\S+$/.test(line.text);
}

/**
 * Parses the first line: the grid's upper-right corner, e.g. "5 3".
 * @param line The grid line.
 * @returns The upper-right corner; the lower-left is always (0, 0).
 * @throws InputError if the line isn't exactly two valid coordinates.
 */
function parseGrid(line: Line): Position {
  const parts = line.text.split(/\s+/);
  if (parts.length !== 2) {
    throw new InputError(
      `Expected grid size "x y", got "${line.text}"`,
      line.number
    );
  }
  const [x, y] = parts.map((part) => parseCoordinate(part, line));
  return { x: x!, y: y! };
}

/**
 * Parses a robot's starting position line, "x y orientation", e.g. "1 1 E".
 * @param line The position line.
 * @param upperRight The grid's upper-right corner, to check the robot starts on the grid.
 * @returns The robot's starting state, not lost.
 * @throws InputError if the line isn't three fields, a coordinate is invalid,
 * the orientation isn't N, E, S or W, or the robot starts off the grid.
 */
function parseStart(line: Line, upperRight: Position): RobotPlan["start"] {
  const parts = line.text.split(/\s+/);
  if (parts.length !== 3) {
    throw new InputError(
      `Expected robot position "x y orientation", got "${line.text}"`,
      line.number
    );
  }
  const [rawX, rawY, rawOrientation] = parts as [string, string, string];
  const x = parseCoordinate(rawX, line);
  const y = parseCoordinate(rawY, line);

  if (!isOrientation(rawOrientation)) {
    throw new InputError(
      `Orientation must be one of N, E, S, W, got "${rawOrientation}"`,
      line.number
    );
  }
  if (x > upperRight.x || y > upperRight.y) {
    throw new InputError(
      `Robot starts at (${x}, ${y}), outside the grid (0, 0) to (${upperRight.x}, ${upperRight.y})`,
      line.number
    );
  }

  return { position: { x, y }, orientation: rawOrientation, lost: false };
}

/**
 * Checks a robot's instruction line, e.g. "FRRFLLFFRRFLL".
 * @param line The instruction line.
 * @param valid The instruction letters to accept.
 * @returns The instructions, unchanged, once every letter is known.
 * @throws InputError if the line is longer than MAX_INSTRUCTION_LENGTH, or has
 * a letter that isn't in `valid` (letters are case-sensitive).
 */
function parseInstructions(line: Line, valid: ReadonlySet<string>): string {
  if (line.text.length > MAX_INSTRUCTION_LENGTH) {
    throw new InputError(
      `Instructions must be under ${MAX_INSTRUCTION_LENGTH + 1} characters, got ${line.text.length}`,
      line.number
    );
  }
  for (const char of line.text) {
    if (!valid.has(char)) {
      throw new InputError(`Unknown instruction '${char}'`, line.number);
    }
  }
  return line.text;
}

/**
 * Parses one coordinate. Only digits are allowed, so negative numbers and
 * decimals are rejected; leading zeros are fine ("05" is 5).
 * @param raw The coordinate's text, e.g. "3".
 * @param line The line it came from, for the error's line number.
 * @returns The coordinate as a number.
 * @throws InputError if it isn't a whole number from 0 to MAX_COORDINATE.
 */
function parseCoordinate(raw: string, line: Line): number {
  if (!/^\d+$/.test(raw)) {
    throw new InputError(
      `Coordinate must be a whole number from 0 to ${MAX_COORDINATE}, got "${raw}"`,
      line.number
    );
  }
  const value = Number(raw);
  if (value > MAX_COORDINATE) {
    throw new InputError(
      `Coordinate must be at most ${MAX_COORDINATE}, got ${value}`,
      line.number
    );
  }
  return value;
}
