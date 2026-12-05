/** Raised when the input text is malformed. Carries the 1-based line number. */
export class InputError extends Error {
  constructor(
    message: string,
    readonly line: number
  ) {
    super(`Line ${line}: ${message}`);
    this.name = "InputError";
  }
}
