import { COMMANDS, type Command } from "./commands";
import { Grid } from "./domain/grid";
import type { Mission, RobotPlan, RobotState } from "./domain/types";

/**
 * Runs one robot's instructions in order on the given grid.
 *
 * - A move that stays on the grid is applied.
 * - A move off the grid from a scented point is ignored, and the robot carries on.
 * - Otherwise the robot is lost: it leaves a scent at its last on-grid position,
 *   reports that position, and ignores any remaining instructions.
 * @param plan The robot's starting state and its instructions.
 * @param grid The grid to run on. Its scents are read, and a new one is
 * added if the robot is lost.
 * @param commands The instruction letters and their commands. Defaults to COMMANDS;
 * the extensibility test passes its own.
 * @returns The robot's final state, with `lost: true` if it fell off.
 * @throws Error if an instruction has no command. The parser rejects unknown
 * letters first, so this would be a bug.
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

/**
 * Runs every robot in order on one new grid. Each robot finishes before the
 * next starts, and scents left by earlier robots affect later ones.
 * @param mission The grid size and every robot's plan.
 * @param commands The instruction letters and their commands. Defaults to COMMANDS.
 * @returns Each robot's final state, in the same order as the plans.
 */
export function runMission(
  mission: Mission,
  commands: ReadonlyMap<string, Command> = COMMANDS
): RobotState[] {
  const grid = new Grid(mission.upperRight);
  return mission.robots.map((plan) => runRobot(plan, grid, commands));
}
