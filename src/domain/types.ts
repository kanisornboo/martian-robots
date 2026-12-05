/** The direction a robot faces. North is towards larger y. */
export type Orientation = "N" | "E" | "S" | "W";

/** A grid point. (0, 0) is the lower-left corner. */
export interface Position {
  readonly x: number;
  readonly y: number;
}

/** A robot at one moment: where it is, which way it faces, and whether it is lost. */
export interface RobotState {
  /** For a lost robot, the last position it had on the grid. */
  readonly position: Position;
  readonly orientation: Orientation;
  /** True once the robot has fallen off the grid; it then stops for good. */
  readonly lost: boolean;
}

/** One robot from the input: where it starts and the instructions it runs. */
export interface RobotPlan {
  readonly start: RobotState;
  /** The instruction letters, already checked by the parser, e.g. "RFRFRFRF". */
  readonly instructions: string;
}

/** The whole parsed input: the grid size and every robot, in input order. */
export interface Mission {
  /** The grid's upper-right corner; the lower-left is always (0, 0). */
  readonly upperRight: Position;
  readonly robots: readonly RobotPlan[];
}
