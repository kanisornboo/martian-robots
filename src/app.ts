import { formatResults } from "./formatter";
import { parseMission } from "./parser";
import { runMission } from "./simulator";

/**
 *
 * @param input The input text representing the mission.
 * @returns The output text after running the mission.
 * This function orchestrates the parsing, simulation, and formatting of the mission input.
 */
export function run(input: string): string {
  return formatResults(runMission(parseMission(input)));
}
