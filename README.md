# Martian Robots

A TypeScript solution to the Martian Robots problem: robots move around a bounded grid of Mars, get lost off the edges, and leave a "scent" that saves later robots from the same fate.

## Running it

Needs Node.js 22.12 or later (`.nvmrc` pins 22; also tested on 24 and 26). TypeScript runs directly through `tsx`, so there is no build step.

```sh
npm install
npm start -- examples/sample-input.txt   # read from a file
npm start < examples/sample-input.txt    # or from stdin
```

Expected output for the sample (`examples/sample-input.txt`, exactly as the brief gives it):

```text
1 1 E
3 3 N LOST
2 3 S
```

Invalid input, or a file that can't be read, prints a message to stderr and exits with code 1:

```text
$ printf '5 3\n1 1 E\nRFX\n' | npm start --silent
Invalid input. Line 3: Unknown instruction 'X'
```

## Tests and checks

```sh
npm test               # Vitest
npm run test:coverage  # fails below 90%
npm run typecheck      # tsc
npm run lint           # oxlint
npm run format:check   # Prettier
```

GitHub Actions runs all of these on Node 22 and 26 for every push to `main` and every pull request.

## Structure

```text
src/
  cli.ts           the only file that does I/O: reads a file or stdin, prints results or an error
  app.ts           run(input): parse -> simulate -> format, tested end to end
  parser.ts        input text to a Mission, with line-numbered InputErrors (errors.ts)
  commands.ts      L, R, F as pure functions, and the COMMANDS lookup (the extension point)
  simulator.ts     runs each robot in turn, applying the edge and scent rules
  formatter.ts     robot states to output lines
  domain/          types (all readonly), orientation turning and steps, Grid (bounds + scents)
  tests/           one test file per module, plus the CLI run in a real process
```

## Design decisions

**Commands are pure; the simulator owns the rules.** A command is `(robot) => robot`: `F` proposes the next position and knows nothing about the grid. For each instruction, the simulator then decides:

```mermaid
flowchart TD
    next(["Next instruction"]) --> propose["Command proposes a new state"]
    propose --> onGrid{"On the grid?"}
    onGrid -->|yes| accept["Accept the move"]
    onGrid -->|no| scented{"Scent at the robot's<br/>current position?"}
    scented -->|yes| ignore["Ignore it and carry on"]
    scented -->|no| lost(["Leave a scent, report LOST,<br/>ignore remaining instructions"])
```

Because the edge and scent rules live in one place, any future command gets them for free.

**Adding a command** is one entry in the `COMMANDS` map. The parser accepts any letter in the map and the simulator applies the rules to all of them, so no other source file changes. A test adds a backwards command this way. I stopped there rather than building a plugin system.

**Scents are stored per grid point, not per point and direction.** The brief says the scent "is left at the last grid position" and blocks moving off "from a grid point", so a scent is keyed on `x,y`. This only matters at corners: a robot lost going south from `(0, 0)` also stops a later robot going west off `(0, 0)`. A test labelled `DECISION` pins this, and keying by direction too would be a small change in `Grid`.

**Fail loudly on bad input.** The parser is relaxed about layout (blank lines, extra spaces, Windows line endings) but strict about content. It rejects bad coordinates, coordinates over 50, unknown orientations or letters, robots starting off the grid, missing instruction lines and instructions of 100+ characters, naming the line. Skipping a bad robot silently would also change which scents later robots see.

## Assumptions and trade-offs

- I worked from the problem statement as given; on a real project I'd clarify the ambiguities before writing code.
- A lost robot reports its last position on the grid and ignores the rest of its instructions.
- Robots don't collide or block each other; the brief doesn't mention it. Scents are the only state shared between robots, held in the one mutable object, `Grid`, which lives for one mission.
- Bounds are inclusive: `5 3` means x runs 0 to 5. A `0 0` grid is a single point.
- Letters are case-sensitive. Because blank lines are skipped, a robot can't have an empty instruction line.
- Input is read in full and parsing stops at the first error. With at most a 50 × 50 grid, streaming wasn't worth the complexity.

## How I used AI

I built this with Claude Code as a pair programmer, directed by me throughout.

- [`CLAUDE.md`](CLAUDE.md) holds the standards and decisions I set up front, committed so you can see exactly what it was told.
- Each change went through its own pull request, which I reviewed before merging. The history shows the order it was built in.
- Where the brief is open to interpretation, I made the call and recorded the reasoning above.
- I've read every line and can explain, defend and extend any of it.

Time spent: about 5 hours over one evening, including setting up the tooling.

## With more time

- Report every input error in one pass, rather than stopping at the first.
- An option to keep going past a bad robot, if partial output were preferred.
- Make the scent policy (point, or point plus direction) a choice once someone decides which one Mars uses.
