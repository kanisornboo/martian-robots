import { stepFor, turnLeft, turnRight } from "./domain/orientation";

import type { RobotState } from "./domain/types";

/**
 * A robot instruction: takes the robot's current state and returns the state
 * it proposes next, leaving the input unchanged. Commands know nothing about
 * the grid; the simulator decides whether a proposed position is allowed.
 */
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
 * Every instruction letter and its command. This is the extension point:
 * adding a command is one entry here, and both the parser (which letters are
 * valid) and the simulator (what each letter does) pick it up.
 */
export const COMMANDS: ReadonlyMap<string, Command> = new Map<string, Command>([
  ["L", left],
  ["R", right],
  ["F", forward]
]);
