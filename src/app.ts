import { formatResults } from "./formatter";
import { parseMission } from "./parser";
import { runMission } from "./simulator";

/**
 * Runs a whole mission: parses the input, simulates every robot and formats
 * the results. It does no I/O, so it can be tested end to end.
 * @param input The input text: grid size, then a position and instruction line per robot.
 * @returns One output line per robot, e.g. "3 3 N LOST".
 * @throws InputError if the input is malformed.
 */
export function run(input: string): string {
  return formatResults(runMission(parseMission(input)));
}
