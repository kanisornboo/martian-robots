import type { Orientation, RobotPlan, RobotState } from "../domain/types.js";

/**
 *
 * @param x
 * @param y
 * @param orientation
 * @param lost
 * @returns The robot state at the specified position and orientation, with the lost status.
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
 *
 * @param x
 * @param y
 * @param orientation
 * @param instructions
 * @returns The robot plan with the specified start state and instructions.
 */
export function plan(
  x: number,
  y: number,
  orientation: Orientation,
  instructions: string
): RobotPlan {
  return { start: robotAt(x, y, orientation), instructions };
}
