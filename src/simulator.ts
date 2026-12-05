import { COMMANDS, type Command } from "./commands.js";
import { Grid } from "./domain/grid.js";
import type { Mission, RobotPlan, RobotState } from "./domain/types.js";

/**
 * Runs one robot to completion on the given grid.
 *
 * - A move that stays on the grid is applied.
 * - A move off the grid from a scented point is ignored, and the robot carries on.
 * - Otherwise the robot is lost: it leaves a scent at its last on-grid position,
 *   reports that position, and ignores any remaining instructions.
 */
export function runRobot(
  plan: RobotPlan,
  grid: Grid,
  commands: ReadonlyMap<string, Command> = COMMANDS
): RobotState {
  let robot = plan.start;

  for (const instruction of plan.instructions) {
    const command = commands.get(instruction);
    if (!command) {
      throw new Error(`Unknown instruction '${instruction}'`);
    }

    const proposed = command(robot);

    if (grid.contains(proposed.position)) {
      robot = proposed;
      continue;
    }

    if (grid.hasScent(robot.position)) {
      continue;
    }

    grid.leaveScent(robot.position);
    return { ...robot, lost: true };
  }

  return robot;
}

/** Runs every robot in order. Scents from earlier robots affect later ones. */
export function runMission(
  mission: Mission,
  commands: ReadonlyMap<string, Command> = COMMANDS
): RobotState[] {
  const grid = new Grid(mission.upperRight);
  return mission.robots.map((plan) => runRobot(plan, grid, commands));
}
