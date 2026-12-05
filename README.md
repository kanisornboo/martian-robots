# Martian Robots

A TypeScript solution to the Martian Robots tech test: robots move around a bounded grid of Mars, get lost off the edges, and leave a "scent" that saves later robots from the same fate.

## Quick Start

Needs Node.js 22.12 or later.

```sh
npm install
npm start -- examples/sample-input.txt   # prints: 1 1 E / 3 3 N LOST / 2 3 S
npm test
```

## Contents

- [Running It](#running-it)
- [Development](#development)
- [Project Structure](#project-structure)
- [Design and Key Decisions](#design-and-key-decisions)
- [Assumptions and Trade-offs](#assumptions-and-trade-offs)
- [Testing](#testing)
- [How I Used AI](#how-i-used-ai)
- [With More Time](#with-more-time)
- [The Brief](#the-brief)

## Running It

Requires Node.js 22.12 or later (`.nvmrc` pins 22; tested on Node 22, 24 and 26). TypeScript runs directly through `tsx`; there is no build step.

```sh
npm install
npm start -- examples/sample-input.txt   # read from a file
npm start < examples/sample-input.txt    # or from stdin
```

Output goes to stdout. Run with no file and nothing piped in, it prints the usage instead of waiting. Invalid input prints a message with the line number to stderr and exits with code 1:

```text
$ printf '5 3\n1 1 E\nRFX\n' | npm start --silent
Invalid input. Line 3: Unknown instruction 'X'
```

A file that can't be read (missing, a directory, no permission) also goes to stderr with exit code 1:

```text
$ npm start --silent -- no-such-file.txt
Cannot read no-such-file.txt: no such file
```

## Development

```sh
npm test               # run the test suite (Vitest)
npm run test:coverage  # coverage report in coverage/, fails below 90%
npm run typecheck      # type-check with tsc
npm run lint           # lint with oxlint
npm run format         # format all files with Prettier
npm run format:check   # check formatting without changing files
```

A Husky pre-commit hook (which needs Node 22.22.1 or later, for lint-staged) runs Prettier, the type check and the linter; a pre-push hook runs the tests. GitHub Actions (`.github/workflows/ci.yml`) runs the type check, lint, format check and tests with coverage on Node 22 and 26 for every pull request and every push to `main`, so the checks can't be skipped.

The linter is [oxlint](https://oxc.rs/docs/guide/usage/linter), with its `correctness` and `suspicious` rule categories as errors (`.oxlintrc.json`). I'd normally use ESLint with `typescript-eslint`, but `typescript-eslint` doesn't support TypeScript 7 yet. oxlint has its own parser, so it works with any TypeScript version and covers most of the same rules.

Its JSDoc plugin keeps doc comments complete: a documented function must have a described `@param` for every parameter and a described `@returns`, and unknown tags are errors. These rules only check functions that already have a doc comment; they don't require one.

## Project Structure

```text
src/
  cli.ts           entry point: reads a file or stdin, prints results or an error
  app.ts           run(input): parse, simulate, format; no I/O, so it is testable end to end
  parser.ts        input text to a Mission, with line-numbered InputErrors
  errors.ts        InputError
  commands.ts      L, R, F as pure functions, and the COMMANDS lookup (the extension point)
  simulator.ts     runs each robot in turn, applying the edge and scent rules
  formatter.ts     robot states to output lines
  domain/
    types.ts       Orientation, Position, RobotState, RobotPlan, Mission (all readonly)
    orientation.ts turnLeft, turnRight, stepFor
    grid.ts        Grid: bounds plus the scents shared between robots
  tests/           Vitest tests, one file per module
examples/
  sample-input.txt the sample input from the brief
```

The flow is a straight pipeline: `parseMission` -> `runMission` -> `formatResults`. Only `cli.ts` touches the file system or the process.

```mermaid
flowchart LR
    input[/"Input text<br/>file or stdin"/] --> cli["cli.ts<br/>reads the input"]
    cli --> parse

    subgraph app ["app.ts: run(input), no I/O"]
        parse["parseMission<br/>parser.ts"] -->|Mission| sim["runMission<br/>simulator.ts"]
        sim -->|"RobotState[]"| format["formatResults<br/>formatter.ts"]
    end

    sim -.->|"one per mission,<br/>shared by every robot"| grid[("Grid<br/>bounds + scents")]
    format --> out[/"stdout<br/>1 1 E<br/>3 3 N LOST<br/>2 3 S"/]
    parse -.->|"InputError,<br/>caught by cli.ts"| err[/"stderr<br/>Invalid input. Line N: ...<br/>exit code 1"/]
```

## Design and Key Decisions

### Commands are pure; the simulator owns the rules

A command is `(robot: RobotState) => RobotState`. `F` simply proposes the next position and knows nothing about the grid. The simulator then decides:

1. the proposed position is on the grid: accept it;
2. it is off the grid and the robot's current point has a scent: ignore the instruction and carry on;
3. otherwise the robot is lost: leave a scent at its current point, report that position with `LOST`, and stop.

This is the loop in `runRobot`, once per instruction:

```mermaid
flowchart TD
    next(["Next instruction"]) --> lookup["Look up the letter in COMMANDS"]
    lookup --> propose["The command proposes a new state<br/>(pure: it knows nothing about the grid)"]
    propose --> onGrid{"Proposed position<br/>on the grid?"}
    onGrid -->|yes| accept["Accept the move"]
    onGrid -->|no| scented{"Scent at the robot's<br/>current position?"}
    scented -->|yes| ignore["Ignore this instruction;<br/>the robot stays put"]
    scented -->|no| lost(["Leave a scent here,<br/>report this position with LOST,<br/>ignore the remaining instructions"])
    accept --> more{"More instructions?"}
    ignore --> more
    more -->|yes| next
    more -->|no| done(["Report the final position"])
```

Keeping the edge and scent rules in one place means every command, including future ones, gets them for free.

### Adding a command

Adding a command is one entry in the `COMMANDS` map in `src/commands.ts`, for example a backwards move:

```ts
export const COMMANDS: ReadonlyMap<string, Command> = new Map<string, Command>([
  ["L", left],
  ["R", right],
  ["F", forward],
  ["B", backward] // new: a pure (robot) => robot function
]);
```

The parser accepts any letter in that map, and the simulator applies the edge and scent rules to every command, so no other source file changes. The one other edit is the `registers exactly L, R and F` test in `commands.test.ts`, which pins the command list on purpose so a new command is a visible change. There is a test that adds a command this way. I deliberately stopped there rather than building a plugin system.

### Scents are stored per grid point, not per point and direction

The brief says the scent "is left at the last grid position" and blocks moving off "from a grid point from which a robot has been previously lost". Both describe a point, so a scent is keyed on `x,y` only.

This matters only at the corners: a robot lost going south from `(0, 0)` also stops a later robot going west off `(0, 0)`. Keying by point plus direction would be an easy change in `Grid` if the business wanted it, but I followed the wording of the brief. A test labelled `DECISION` pins this behaviour.

### Other behaviour

- **After LOST:** remaining instructions are ignored, and the robot reports its last position on the grid.
- **Ignored moves:** a blocked move is skipped and the robot carries on with the rest of its instructions.
- **Collisions:** robots don't collide or block each other, because the brief doesn't mention it. Scents are the only state shared between robots.
- **Immutability:** robot states are readonly and every command returns a new state. `Grid` is the one mutable object, and it lives for one mission.

### Input handling

The parser is relaxed about layout and strict about content.

Accepted: blank lines anywhere (or none between robots), extra whitespace, Windows line endings, and a grid with no robots. Because blank lines are skipped, a robot can't have an empty instruction line: the next non-blank line is read as its instructions.

Rejected with an `InputError` naming the line:

- missing grid line, or a grid line that isn't two whole numbers
- a coordinate that isn't a non-negative whole number, or is over 50
- a robot position that isn't `x y orientation`, or an orientation other than `N`, `E`, `S`, `W` (case-sensitive)
- a robot that starts outside the grid
- a position with no instruction line after it
- an unknown instruction letter
- an instruction string of 100 characters or more

I chose to fail loudly rather than guess, because silently skipping a bad robot would also change which scents later robots see.

## Assumptions and Trade-offs

- Bounds are inclusive: `5 3` means x runs 0 to 5 and y runs 0 to 3. A `0 0` grid is a single point.
- Coordinate and length limits come from the brief and live as constants in `parser.ts`.
- Input is read in full before anything runs. With at most 50 x 50 grid points and short instruction strings, streaming wasn't worth the complexity.
- The whole input is rejected on the first error rather than collecting every error. That keeps the parser simple; collecting errors is listed below.

## Testing

The tests are mostly table-driven and cover:

- the sample input end to end through `run()` (`app.test.ts`), and through the parser and the simulator separately
- full 360° turns in both directions, and `turnLeft`/`turnRight` undoing each other
- falling off each of the four edges
- a scent saving a later robot, and a robot carrying on after an ignored move
- instructions after LOST being ignored
- the corner scent decision
- adding a new command without changing the simulator or the parser
- every parser error, including correct line numbers after blank lines
- the CLI in a separate process (`cli.test.ts`): a file argument, piped stdin, invalid input, and files it can't read, checking stdout, stderr and the exit code. The usage message needs a real terminal, so it isn't covered. These runs aren't counted in the coverage report, because v8 coverage can't see child processes.

## How I Used AI

I built this with Claude Code as a pair programmer, directed by me throughout.

- **Guidelines up front:** [`CLAUDE.md`](CLAUDE.md) sets out the standards and constraints Claude worked to: the scope limits, the module structure, the decisions to make and the tests that must exist. It is committed so you can see exactly what it was told.
- **Small, reviewed steps:** each change went on its own branch and through its own pull request, which I reviewed before merging. The git history and PRs show the order the code was built in.
- **Automatic checks:** a pre-commit hook runs Prettier, the type check and the linter, and a pre-push hook runs the tests. GitHub Actions then runs the type check, lint, format check and tests with coverage on Node 22 and 26 for every pull request and every push to `main`, so the checks don't depend on my machine and can't be skipped.
- **Decisions are mine:** where the brief is open to interpretation (scent per grid point, what a lost robot reports, failing on bad input), I made the call and recorded the reasoning above.
- **I own the code:** I've read every line and can explain, defend and extend any of it.

## With More Time

- Report all input errors in one pass instead of stopping at the first.
- An option to keep going past a bad robot, if the business preferred partial output.
- Make the scent policy (point or point plus direction) a choice, once someone decides which one Mars actually uses.
- A small set of example input files covering the error cases, for manual checks of the CLI.

## The Brief

The problem as given, kept here for reference.

### The Problem

The surface of Mars can be modelled by a rectangular grid around which robots are able to move according to instructions provided from Earth. You are to write a program that determines each sequence of robot positions and reports the final position of the robot.

A robot position consists of a grid coordinate (a pair of integers: x-coordinate followed by y-coordinate) and an orientation (`N`, `S`, `E`, `W` for north, south, east, and west). A robot instruction is a string of the letters `L`, `R`, and `F` which represent, respectively, the instructions:

- **Left:** the robot turns left 90 degrees and remains on the current grid point.
- **Right:** the robot turns right 90 degrees and remains on the current grid point.
- **Forward:** the robot moves forward one grid point in the direction of the current orientation and maintains the same orientation.

The direction North corresponds to the direction from grid point `(x, y)` to grid point `(x, y+1)`.

There is also a possibility that additional command types may be required in the future and provision should be made for this.

Since the grid is rectangular and bounded (...yes Mars is a strange planet), a robot that moves "off" an edge of the grid is lost forever. However, lost robots leave a robot "scent" that prohibits future robots from dropping off the world at the same grid point. The scent is left at the last grid position the robot occupied before disappearing over the edge. An instruction to move "off" the world from a grid point from which a robot has been previously lost is simply ignored by the current robot.

### The Input

The first line of input is the upper-right coordinates of the rectangular world; the lower-left coordinates are assumed to be `0, 0`.

The remaining input consists of a sequence of robot positions and instructions (two lines per robot).

A position consists of two integers specifying the initial coordinates of the robot and an orientation (`N`, `S`, `E`, `W`), all separated by whitespace on one line. A robot instruction is a string of the letters `L`, `R`, and `F` on one line.

Each robot is processed sequentially, i.e., finishes executing the robot instructions before the next robot begins execution.

- The maximum value for any coordinate is 50.
- All instruction strings will be less than 100 characters in length.

### The Output

For each robot position/instruction in the input, the output should indicate the final grid position and orientation of the robot. If a robot falls off the edge of the grid the word `LOST` should be printed after the position and orientation.

### Sample Input and Output

The sample is in [`examples/sample-input.txt`](examples/sample-input.txt), exactly as the brief gives it. The parser also accepts blank lines between robots.

Sample input:

```text
5 3
1 1 E
RFRFRFRF
3 2 N
FRRFLLFFRRFLL
0 3 W
LLFFFLFLFL
```

Expected output:

```text
1 1 E
3 3 N LOST
2 3 S
```
