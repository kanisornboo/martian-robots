import type { Orientation, RobotPlan, RobotState } from "../domain/types";

/**
 * Builds a robot state for tests.
 * @param x The x-coordinate.
 * @param y The y-coordinate.
 * @param orientation The direction the robot faces.
 * @param lost Whether the robot is lost; defaults to false.
 * @returns The robot state at the given position and orientation.
 */
export function robotAt(
  x: number,
  y: number,
  orientation: Orientation,
  lost = false
): RobotState {
  return { position: { x, y }, orientation, lost };
}

/**
 * Builds a robot plan for tests: a starting state plus its instruction string.
 * @param x The starting x-coordinate.
 * @param y The starting y-coordinate.
 * @param orientation The starting orientation.
 * @param instructions The instruction letters, e.g. "RFRFRFRF".
 * @returns A plan whose robot starts on the grid (not lost).
 */
export function plan(
  x: number,
  y: number,
  orientation: Orientation,
  instructions: string
): RobotPlan {
  return { start: robotAt(x, y, orientation), instructions };
}
