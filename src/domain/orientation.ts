import type { Orientation } from "./types";

const LEFT_OF: Record<Orientation, Orientation> = {
  N: "W",
  W: "S",
  S: "E",
  E: "N",
};

const RIGHT_OF: Record<Orientation, Orientation> = {
  N: "E",
  E: "S",
  S: "W",
  W: "N",
};

/**
 * Turns the orientation to the left (counter-clockwise).
 * @param orientation The current orientation.
 * @returns The new orientation after turning left.
 * @example
 * turnLeft("N"); // returns "W"
 * "W" means West.
 * "N" means North.
 * "E" means East.
 * "S" means South.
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
 * "W" means West.
 * "N" means North.
 * "E" means East.
 * "S" means South.
 */
export function turnRight(orientation: Orientation): Orientation {
  return RIGHT_OF[orientation];
}

// example turnLeft
// console.log(turnLeft("N")); // should output "W"
// example turnRight
// console.log(turnRight("N")); // should output "E"
