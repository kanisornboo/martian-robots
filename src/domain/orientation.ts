import type { Orientation, Position } from "./types";

const LEFT_OF: Record<Orientation, Orientation> = {
  N: "W",
  W: "S",
  S: "E",
  E: "N"
};

const RIGHT_OF: Record<Orientation, Orientation> = {
  N: "E",
  E: "S",
  S: "W",
  W: "N"
};

/**
 * Turns the orientation to the left (counter-clockwise).
 * @param orientation The current orientation.
 * @returns The new orientation after turning left.
 * @example
 * turnLeft("N"); // returns "W"
 */
export function turnLeft(orientation: Orientation): Orientation {
  return LEFT_OF[orientation];
}

/**
 * Turns the orientation to the right (clockwise).
 * @param orientation The current orientation.
 * @returns The new orientation after turning right.
 * @example
 * turnRight("N"); // returns "E"
 */
export function turnRight(orientation: Orientation): Orientation {
  return RIGHT_OF[orientation];
}

/**
 * Returns the step vector for moving one unit in the given orientation.
 * @param orientation The current orientation.
 * @returns The step vector corresponding to the orientation.
 * @example
 * stepFor("N"); // returns { x: 0, y: 1 }
 * stepFor("E"); // returns { x: 1, y: 0 }
 * stepFor("S"); // returns { x: 0, y: -1 }
 * stepFor("W"); // returns { x: -1, y: 0 }
 */
export function stepFor(orientation: Orientation): Position {
  switch (orientation) {
    case "N":
      return { x: 0, y: 1 };
    case "E":
      return { x: 1, y: 0 };
    case "S":
      return { x: 0, y: -1 };
    case "W":
      return { x: -1, y: 0 };
  }
}

/**
 * Checks whether a string is one of the four orientations.
 * @param value The string value to check.
 * @returns True if the value is a valid orientation ("N", "E", "S", "W"), false otherwise.
 * @example
 * isOrientation("N"); // returns true
 * isOrientation("A"); // returns false
 */
export function isOrientation(value: string): value is Orientation {
  return Object.hasOwn(LEFT_OF, value);
}
