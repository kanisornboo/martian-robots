import { InputError } from "./errors";
import { readFileSync } from "node:fs";
import { run } from "./app";

const USAGE = `Usage:
  npm start -- path/to/input.txt
  npm start < path/to/input.txt`;

function main(): void {
  const path = process.argv[2];

  // With no file and nothing piped in, reading stdin would wait for typing
  // that never comes, so show how to run it instead.
  if (path === undefined && process.stdin.isTTY) {
    fail(USAGE);
    return;
  }

  try {
    const input = readFileSync(path ?? 0, "utf8"); // 0 = stdin
    process.stdout.write(`${run(input)}\n`);
  } catch (error) {
    if (error instanceof InputError) {
      fail(`Invalid input. ${error.message}`);
    } else if (isFileNotFound(error)) {
      fail(`File not found: ${path}`);
    } else {
      throw error;
    }
  }
}

/**
 * Checks if the error is a file not found error.
 * @param error The error to check.
 * @returns True if the error is a file not found error, false otherwise.
 */
function isFileNotFound(error: unknown): boolean {
  return error instanceof Error && "code" in error && error.code === "ENOENT";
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
