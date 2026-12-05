import type { RobotState } from "./domain/types";

/**
 * Formats the state of a robot as a string.
 *
 * @param robot The robot state to format.
 * @returns The formatted string representing the robot's state.
 * If the robot is lost, the string will include "LOST" at the end.
 */
export function formatRobot(robot: RobotState): string {
  const base = `${robot.position.x} ${robot.position.y} ${robot.orientation}`;
  return robot.lost ? `${base} LOST` : base;
}

/**
 * Formats the results of multiple robots as a string.
 *
 * @param robots The array of robot states to format.
 * @returns The formatted string representing all robot states, separated by newlines.
 * Each robot's state will be formatted using the `formatRobot` function.
 */
export function formatResults(robots: readonly RobotState[]): string {
  return robots.map(formatRobot).join("\n");
}
