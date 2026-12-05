import { stepFor, turnLeft, turnRight } from "./domain/orientation.js";

import type { RobotState } from "./domain/types.js";

export type Command = (robot: RobotState) => RobotState;

/**
 *
 * @param robot
 * @returns The new robot state after turning left.
 * This command rotates the robot 90 degrees to the left without changing its position.
 */
export const left: Command = (robot) => {
  return {
    ...robot,
    orientation: turnLeft(robot.orientation)
  };
};

/**
 *
 * @param robot
 * @returns The new robot state after turning right.
 * This command rotates the robot 90 degrees to the right without changing its position.
 */
export const right: Command = (robot) => {
  return {
    ...robot,
    orientation: turnRight(robot.orientation)
  };
};

/**
 *
 * @param robot
 * @returns The new robot state after moving forward.
 * This command moves the robot one step forward in its current orientation.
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
