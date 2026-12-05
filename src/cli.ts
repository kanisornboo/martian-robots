import { InputError } from "./errors";
import { readFileSync } from "node:fs";
import { run } from "./app";

const USAGE = `Usage:
  npm start -- path/to/input.txt
  npm start < path/to/input.txt`;

/** Plain-English reasons for the read errors people usually hit. */
const READ_ERROR_REASONS: ReadonlyMap<string, string> = new Map([
  ["ENOENT", "no such file"],
  ["EISDIR", "it is a directory"],
  ["EACCES", "permission denied"]
]);

/**
 * Runs the program: reads the input from the file named in the first
 * argument, or from piped stdin, and prints one line per robot to stdout.
 * Bad input and unreadable files go to stderr with exit code 1; any other
 * error is a bug, so it is rethrown with its stack trace.
 */
function main(): void {
  const path = process.argv[2];

  // With no file and nothing piped in, reading stdin would wait for typing
  // that never comes, so show how to run it instead.
  if (path === undefined && process.stdin.isTTY) {
    fail(USAGE);
    return;
  }

  // Reading and running are caught separately, so any read error is reported
  // as one, whatever its code.
  let input: string;
  try {
    input = readFileSync(path ?? 0, "utf8"); // 0 = stdin
  } catch (error) {
    fail(`Cannot read ${path ?? "stdin"}: ${readErrorReason(error)}`);
    return;
  }

  try {
    process.stdout.write(`${run(input)}\n`);
  } catch (error) {
    if (error instanceof InputError) {
      fail(`Invalid input. ${error.message}`);
    } else {
      throw error; // a bug, not bad input: keep the stack trace
    }
  }
}

/**
 * Explains why the input couldn't be read.
 * @param error What readFileSync threw.
 * @returns A plain reason such as "no such file" for common errors,
 * otherwise Node's own message.
 */
function readErrorReason(error: unknown): string {
  if (!(error instanceof Error)) {
    return String(error);
  }
  const code = "code" in error ? String(error.code) : "";
  return READ_ERROR_REASONS.get(code) ?? error.message;
}

/**
 * Reports a failure: prints the message to stderr and sets exit code 1.
 * It sets `process.exitCode` rather than calling `process.exit()`, so
 * pending output is flushed and Node exits normally when the work is done.
 * @param message The message to print.
 */
function fail(message: string): void {
  process.stderr.write(`${message}\n`);
  process.exitCode = 1;
}

main();
