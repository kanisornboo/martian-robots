import { describe, expect, it } from "vitest";
import { COMMANDS, type Command } from "../commands";
import { Grid } from "../domain/grid";
import { stepFor } from "../domain/orientation";
import { runMission, runRobot } from "../simulator";
import { plan, robotAt } from "./helpers";

/**
 * Creates a new grid with no scents, sized like the sample's ("5 3").
 * @returns A grid whose upper-right corner is (5, 3).
 */
const grid5x3 = () => new Grid({ x: 5, y: 3 });

/**
 * A command the app doesn't have, used by the extensibility test below:
 * moves one grid point backwards, keeping the orientation.
 * @param robot The robot's current state.
 * @returns A new state one point behind the robot.
 */
const backward: Command = (robot) => {
  const step = stepFor(robot.orientation);
  return {
    ...robot,
    position: { x: robot.position.x - step.x, y: robot.position.y - step.y }
  };
};

describe("runRobot: moving on the grid", () => {
  it("an empty instruction string leaves the robot where it started", () => {
    expect(runRobot(plan(1, 1, "E", ""), grid5x3())).toEqual(
      robotAt(1, 1, "E")
    );
  });

  it("follows a loop back to its starting point", () => {
    expect(runRobot(plan(1, 1, "E", "RFRFRFRF"), grid5x3())).toEqual(
      robotAt(1, 1, "E")
    );
  });

  it("can travel right up to the edge without being lost", () => {
    expect(runRobot(plan(0, 0, "E", "FFFFF"), grid5x3())).toEqual(
      robotAt(5, 0, "E")
    );
  });
});

describe("runRobot: getting lost", () => {
  it.each([
    ["north", 2, 3, "N"],
    ["east", 5, 1, "E"],
    ["south", 2, 0, "S"],
    ["west", 0, 1, "W"]
  ] as const)(
    "is lost off the %s edge and reports its last on-grid position",
    (_edge, x, y, facing) => {
      expect(runRobot(plan(x, y, facing, "F"), grid5x3())).toEqual(
        robotAt(x, y, facing, true)
      );
    }
  );

  it("ignores every instruction after it is lost", () => {
    expect(runRobot(plan(2, 3, "N", "FRFFL"), grid5x3())).toEqual(
      robotAt(2, 3, "N", true)
    );
  });

  it("leaves a scent where it was lost", () => {
    const grid = grid5x3();
    runRobot(plan(2, 3, "N", "F"), grid);
    expect(grid.hasScent({ x: 2, y: 3 })).toBe(true);
  });
});

describe("runRobot: scents", () => {
  it("a later robot ignores a move off the edge from a scented point", () => {
    const grid = grid5x3();
    grid.leaveScent({ x: 2, y: 3 });
    expect(runRobot(plan(2, 3, "N", "F"), grid)).toEqual(robotAt(2, 3, "N"));
  });

  it("after an ignored move, the robot carries on with the rest of its instructions", () => {
    const grid = grid5x3();
    grid.leaveScent({ x: 2, y: 3 });
    expect(runRobot(plan(2, 3, "N", "FRF"), grid)).toEqual(robotAt(3, 3, "E"));
  });

  it("a scent only protects its own grid point", () => {
    const grid = grid5x3();
    grid.leaveScent({ x: 2, y: 3 });
    expect(runRobot(plan(1, 3, "N", "F"), grid)).toEqual(
      robotAt(1, 3, "N", true)
    );
  });

  it("a scent does not stop moves that stay on the grid", () => {
    const grid = grid5x3();
    grid.leaveScent({ x: 2, y: 3 });
    expect(runRobot(plan(2, 3, "S", "F"), grid)).toEqual(robotAt(2, 2, "S"));
  });

  // DECISION: scents are keyed by grid point only, not point + direction.
  // This only matters at corners. See README: Design and Key Decisions.
  it("DECISION: a scent at a corner blocks falling off in either direction", () => {
    const grid = grid5x3();
    runRobot(plan(0, 0, "S", "F"), grid);
    expect(runRobot(plan(0, 0, "W", "F"), grid)).toEqual(robotAt(0, 0, "W"));
  });

  it("a lost robot does not leave a second scent elsewhere", () => {
    const grid = grid5x3();
    runRobot(plan(2, 3, "N", "FRF"), grid);
    expect(grid.hasScent({ x: 3, y: 3 })).toBe(false);
  });
});

describe("runMission", () => {
  it("produces the expected output for the sample input", () => {
    const results = runMission({
      upperRight: { x: 5, y: 3 },
      robots: [
        plan(1, 1, "E", "RFRFRFRF"),
        plan(3, 2, "N", "FRRFLLFFRRFLL"),
        plan(0, 3, "W", "LLFFFLFLFL")
      ]
    });
    expect(results).toEqual([
      robotAt(1, 1, "E"),
      robotAt(3, 3, "N", true),
      robotAt(2, 3, "S")
    ]);
  });

  it("carries scents between robots: the second survives where the first was lost", () => {
    const results = runMission({
      upperRight: { x: 5, y: 3 },
      robots: [plan(2, 3, "N", "F"), plan(2, 3, "N", "F")]
    });
    expect(results).toEqual([robotAt(2, 3, "N", true), robotAt(2, 3, "N")]);
  });

  it("a mission with no robots produces no results", () => {
    expect(runMission({ upperRight: { x: 5, y: 3 }, robots: [] })).toEqual([]);
  });
});

describe("extensibility", () => {
  it("a new command works without touching the simulator, and gets the edge rules for free", () => {
    const extended = new Map([...COMMANDS, ["B", backward]]);

    expect(runRobot(plan(2, 2, "N", "B"), grid5x3(), extended)).toEqual(
      robotAt(2, 1, "N")
    );
    expect(runRobot(plan(2, 0, "N", "B"), grid5x3(), extended)).toEqual(
      robotAt(2, 0, "N", true)
    );
  });
});
