import { stepFor, turnLeft, turnRight } from "./domain/orientation";

import type { RobotState } from "./domain/types";

export type Command = (robot: RobotState) => RobotState;

/**
 * Rotates the robot 90 degrees to the left without changing its position.
 * @param robot The robot's current state.
 * @returns A new state facing the new orientation; the input is not modified.
 */
export const left: Command = (robot) => {
  return {
    ...robot,
    orientation: turnLeft(robot.orientation)
  };
};

/**
 * Rotates the robot 90 degrees to the right without changing its position.
 * @param robot The robot's current state.
 * @returns A new state facing the new orientation; the input is not modified.
 */
export const right: Command = (robot) => {
  return {
    ...robot,
    orientation: turnRight(robot.orientation)
  };
};

/**
 * Moves the robot one grid point forward in its current orientation.
 * It does not check the grid: the result may be off the grid, and the
 * caller decides whether the robot is lost or the move is blocked by a scent.
 * @param robot The robot's current state.
 * @returns A new state at the next position; the input is not modified.
 */
export const forward: Command = (robot) => {
  const step = stepFor(robot.orientation);
  return {
    ...robot,
    position: {
      x: robot.position.x + step.x,
      y: robot.position.y + step.y
    }
  };
};

/**
 * A map of command strings to their corresponding command functions.
 * "L" maps to the left command.
 * "R" maps to the right command.
 * "F" maps to the forward command.
 */
export const COMMANDS: ReadonlyMap<string, Command> = new Map<string, Command>([
  ["L", left],
  ["R", right],
  ["F", forward]
]);
