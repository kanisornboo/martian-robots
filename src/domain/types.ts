export type Orientation = "N" | "E" | "S" | "W";

export interface Position {
  readonly x: number;
  readonly y: number;
}

export interface RobotState {
  readonly position: Position;
  readonly orientation: Orientation;
  readonly lost: boolean;
}

export interface RobotPlan {
  readonly start: RobotState;
  readonly instructions: string;
}

export interface Mission {
  readonly upperRight: Position;
  readonly robotPlans: readonly RobotPlan[];
}

export interface Grid {
  readonly lowerLeft: Position;
  readonly upperRight: Position;
}
