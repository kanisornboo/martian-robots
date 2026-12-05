import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

// These tests run the CLI in a separate Node process, as `npm start` does,
// so they check what a user actually sees: stdout, stderr and the exit code.
// The usage message needs a real terminal on stdin, so it isn't tested here.

const ROOT = new URL("../..", import.meta.url);
const SAMPLE_OUTPUT = "1 1 E\n3 3 N LOST\n2 3 S\n";

interface CliResult {
  readonly stdout: string;
  readonly stderr: string;
  readonly exitCode: number | null;
}

/**
 * Runs src/cli.ts in a new Node process from the project root.
 * @param args The command-line arguments, e.g. a file path.
 * @param stdin Text piped to the process; empty by default.
 * @returns What the process printed and its exit code.
 */
function runCli(args: readonly string[], stdin = ""): CliResult {
  const result = spawnSync(
    process.execPath,
    ["--import", "tsx", "src/cli.ts", ...args],
    { cwd: ROOT, input: stdin, encoding: "utf8" }
  );
  return {
    stdout: result.stdout,
    stderr: result.stderr,
    exitCode: result.status
  };
}

describe("cli", () => {
  it("reads the input file named as an argument", () => {
    expect(runCli(["examples/sample-input.txt"])).toEqual({
      stdout: SAMPLE_OUTPUT,
      stderr: "",
      exitCode: 0
    });
  });

  it("reads piped stdin when no file is named", () => {
    const input = readFileSync(
      new URL("examples/sample-input.txt", ROOT),
      "utf8"
    );
    expect(runCli([], input)).toEqual({
      stdout: SAMPLE_OUTPUT,
      stderr: "",
      exitCode: 0
    });
  });

  it("prints invalid input to stderr with its line number and exits with 1", () => {
    expect(runCli([], "5 3\n1 1 E\nRFX\n")).toEqual({
      stdout: "",
      stderr: "Invalid input. Line 3: Unknown instruction 'X'\n",
      exitCode: 1
    });
  });

  it.each([
    ["a missing file", "no-such-file.txt", "no such file"],
    ["a directory", "examples", "it is a directory"]
  ])(
    "explains why it can't read %s, without a stack trace, and exits with 1",
    (_case, path, reason) => {
      expect(runCli([path])).toEqual({
        stdout: "",
        stderr: `Cannot read ${path}: ${reason}\n`,
        exitCode: 1
      });
    }
  );
});
