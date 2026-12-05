/** Raised when the input text is malformed. Carries the 1-based line number. */
export class InputError extends Error {
  /**
   * Creates the error. Its message starts with the line, e.g.
   * "Line 3: Unknown instruction 'X'".
   * @param message What is wrong with the line.
   * @param line The 1-based line number in the input, counting blank lines.
   */
  constructor(
    message: string,
    readonly line: number
  ) {
    super(`Line ${line}: ${message}`);
    this.name = "InputError";
  }
}
