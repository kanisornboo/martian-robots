import { describe, expect, it } from "vitest";
import { formatResults, formatRobot } from "../formatter";

import { robotAt } from "./helpers";

describe("formatter", () => {
  it("prints position and orientation for a robot that survived", () => {
    expect(formatRobot(robotAt(1, 1, "E"))).toBe("1 1 E");
  });

  it("adds LOST for a robot that fell off", () => {
    expect(formatRobot(robotAt(3, 3, "N", true))).toBe("3 3 N LOST");
  });

  it("prints one line per robot, in order", () => {
    expect(formatResults([robotAt(1, 1, "E"), robotAt(3, 3, "N", true)])).toBe(
      "1 1 E\n3 3 N LOST"
    );
  });

  it("prints nothing for no robots", () => {
    expect(formatResults([])).toBe("");
  });
});
