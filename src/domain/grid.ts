import type { Position } from "./types";

/**
 * The rectangular world from (0,0) to `upperRight`, plus the scents left by lost robots.
 * Scents are shared by every robot that runs on this grid.
 */
export class Grid {
  private readonly scents: Set<string> = new Set();

  /**
   * Creates a grid with no scents.
   * @param upperRight The upper-right corner; the lower-left is always (0, 0).
   */
  constructor(readonly upperRight: Position) {}

  /**
   * Checks whether a position is on the grid. Both corners, (0,0) and
   * `upperRight`, are on the grid.
   * @param position The position to check.
   * @returns true if the position is within the grid bounds, false otherwise.
   */
  contains(position: Position): boolean {
    return (
      position.x >= 0 &&
      position.y >= 0 &&
      position.x <= this.upperRight.x &&
      position.y <= this.upperRight.y
    );
  }

  /**
   * Checks whether a lost robot has left a scent at a grid point.
   * Points are compared by coordinates, not object identity.
   * @param position The grid point to check.
   * @returns true if a scent was left at this point.
   */
  hasScent(position: Position): boolean {
    return this.scents.has(scentKey(position));
  }

  /**
   * Records a scent at a grid point: the last position a robot occupied
   * before it was lost.
   * @param position The grid point to mark.
   */
  leaveScent(position: Position): void {
    this.scents.add(scentKey(position));
  }
}

/**
 * Turns a position into a string key so scents can be stored in a Set.
 * A Set compares objects by identity, so the position itself can't be the key.
 * @param position The grid point.
 * @returns The key, e.g. "3,3".
 */
function scentKey(position: Position): string {
  return `${position.x},${position.y}`;
}
