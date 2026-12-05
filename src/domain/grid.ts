import type { Position } from "./types";

export class Grid {
  width: number;
  height: number;

  private readonly scents: Set<string> = new Set();

  constructor(readonly upperRight: Position) {
    this.width = upperRight.x;
    this.height = upperRight.y;
  }

  /**
   * Checks if the given position is within the grid bounds.
   * A position is considered within the grid if its coordinates are between (0,0) and the upper-right corner of the grid, inclusive.
   * @param position
   * @returns true if the position is within the grid bounds, false otherwise
   *
   */
  contains(position: Position): boolean {
    return (
      position.x >= 0 &&
      position.y >= 0 &&
      position.x <= this.upperRight.x &&
      position.y <= this.upperRight.y
    );
  }

  hasScent(position: Position): boolean {
    return this.scents.has(scentKey(position));
  }

  leaveScent(position: Position): void {
    this.scents.add(scentKey(position));
  }
}

function scentKey(position: Position): string {
  return `${position.x},${position.y}`;
}
