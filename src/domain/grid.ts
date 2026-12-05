import type { Position } from "./types";

export class Grid {
  width: number;
  height: number;

  constructor(readonly upperRight: Position) {
    throw new Error("Not implemented");
  }

  contains(_position: Position): boolean {
    throw new Error("Not implemented");
  }

  hasScent(_position: Position): boolean {
    throw new Error("Not implemented");
  }

  leaveScent(_position: Position): void {
    throw new Error("Not implemented");
  }
}
