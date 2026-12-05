import type { Mission, Position, RobotPlan } from "./domain/types";

import { COMMANDS } from "./commands";
import { InputError } from "./errors";
import { isOrientation } from "./domain/orientation";

export const MAX_COORDINATE = 50;
export const MAX_INSTRUCTION_LENGTH = 99; // brief: "less than 100 characters"

interface Line {
  readonly text: string;
  readonly number: number;
}

/**
 * Parses the full mission input.
 *
 * Relaxed about layout (blank lines, extra spaces, CRLF), strict about content:
 * anything that doesn't match the brief is rejected with an InputError.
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

function looksLikePosition(line: Line): boolean {
  return /^\d+\s+\d+\s+\S+$/.test(line.text);
}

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
