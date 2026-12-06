# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Solution to the Martian Robots kata in TypeScript. The problem: robots on a bounded grid follow L/R/F commands; a robot that moves off the edge is lost and leaves a scent at its last position, and later robots ignore a move off the edge from a scented point. README.md covers running it and the key decisions.

### Guidelines

These are the standards I set for this codebase. Follow them for every change.

- **Production quality, small scope:** clear structure, meaningful names, sensible errors, tests worth keeping, and a README. Solve the problem well and stop: no frameworks, database, Docker or speculative configuration.
- **Extensible where the brief asks for it:** new commands may come later, so adding one is a single entry in the command lookup. Don't build a plugin system or anything else nobody asked for.
- **Edge cases first:** lost robots, scents and ignored moves are where the problem lives. Every rule gets a test that names it.
- **Easy to run:** a fresh clone should work with `npm install` and the commands below. If a change makes setup harder, it needs a good reason.
- **Code I can own:** I must be able to explain every line and extend it live without help. Prefer plain, obvious code over clever code, and explain any choice that isn't obvious in a short comment or in the README.
- **Time-boxed:** if something would be nice but isn't needed, add it to "With More Time" in the README instead of building it.

### Target structure

All of these are built (see Architecture below).

- **parser:** turns the input text into robots, with clear errors that include line numbers.
- **domain:** `Orientation`, `Position`, an immutable robot, and `Grid` (bounds plus scents).
- **commands:** a lookup from letter to command (`L`, `R`, `F`). This is the extension point.
- **simulator:** runs the robots one after another. Scents are the only state shared between robots.
- **cli:** reads from stdin or a file and prints the results.

### Decisions (written up in the README)

- **Scent storage:** the brief's wording ties a scent to a grid point, not to a point plus direction. This matters at corners: a robot lost going south from (0,0) would also stop a later robot going west off (0,0). I chose point only, following that wording; a `DECISION:` test pins it.
- **After LOST:** the robot's remaining instructions are ignored, and it reports its last position on the grid.
- **Collisions:** robots don't collide, because the brief doesn't mention collisions.
- **Bad input:** a robot starting off the grid, a coordinate over 50, an instruction string of 100 characters or more, an unknown letter. Fail with a clear message rather than guessing.

### Sample input and output

This is the brief's sample, exactly as given: no blank lines between robots. `examples/sample-input.txt` and the end-to-end tests use it verbatim; the parser also accepts blank lines between robots.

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

### Tests that must exist

- the sample input, end to end
- a full 360° turn
- falling off each of the four edges
- a scent saving a later robot
- a robot ignoring a blocked move and carrying on
- instructions after LOST being ignored
- the corner scent case
- parser errors

### README requirements

Build and run, running the tests, key decisions, assumptions and trade-offs, and what would be done with more time.

## Commands

Node.js 22.12+ (`.nvmrc` pins 22; also tested on 24 and 26; `@types/node` is pinned to 22 so the typecheck catches newer APIs). TypeScript runs directly via `tsx` and Vitest; nothing is compiled or emitted.

- `npm test`: run all tests once
- `npx vitest run src/tests/orientation.test.ts`: run one file; add `-t "turnLeft"` to filter by test name
- `npm run test:coverage`: coverage report in `coverage/`; fails below 90% lines/functions/branches/statements
- `npm run typecheck`: `tsc --noEmit`
- `npm run lint`: oxlint (`.oxlintrc.json`: `correctness` and `suspicious` as errors, plus the JSDoc rules below; `--deny-warnings`). Not ESLint: `typescript-eslint` doesn't support TypeScript 7 yet.
- `npm run format` / `npm run format:check`: Prettier
- `npm start -- examples/sample-input.txt` (or `npm start < file`): runs `src/cli.ts`

## Architecture

A straight pipeline: `parseMission` -> `runMission` -> `formatResults`, joined by `run()` in `src/app.ts`. Only `src/cli.ts` does I/O.

- `src/domain/types.ts`: the data model (`Orientation`, `Position`, `RobotState`, `RobotPlan`, `Mission`), all readonly.
- `src/domain/orientation.ts`: pure `turnLeft`, `turnRight` (lookup tables), `stepFor` (unit vector; N is +y) and `isOrientation`.
- `src/domain/grid.ts`: `Grid` class, inclusive bounds plus scents keyed by `x,y` (point only, not direction). The only mutable state, shared across one mission.
- `src/commands.ts`: `Command = (robot) => robot`, pure `left`/`right`/`forward`, and the `COMMANDS` map. Adding a command is one entry here; the parser and simulator pick it up.
- `src/simulator.ts`: `runRobot` applies the rules (on grid: accept; off grid from a scented point: ignore; otherwise: leave scent, return last position with `lost: true`, stop). `runMission` runs robots in order on one `Grid`.
- `src/parser.ts`: lenient about layout (blank lines, whitespace, CRLF), strict about content; throws `InputError` (`src/errors.ts`) with a 1-based line number. Limits are `MAX_COORDINATE` and `MAX_INSTRUCTION_LENGTH`.
- `src/formatter.ts`: `x y O` plus ` LOST`.
- `src/cli.ts`: reads a file path argument or piped stdin (prints usage if neither, instead of waiting on the terminal); prints `InputError`s and any file read error (`Cannot read <path>: <reason>`) to stderr with exit code 1. Tested by `cli.test.ts` in a child process; excluded from coverage because v8 coverage can't see child processes.
- `src/tests/`: Vitest tests, one file per module plus `app.test.ts` end to end, mostly table-driven; `cli.test.ts` runs the CLI with `node --import tsx` and checks stdout, stderr and the exit code; `helpers.ts` has `robotAt` and `plan` builders.

## TypeScript constraints

- `moduleResolution: "Bundler"` with `module: "Preserve"`: relative imports have no file extension (`from "./types"`).
- `noUncheckedIndexedAccess`: indexing an array gives `T | undefined`. Prefer `Record<Union, T>` lookups or exhaustive `switch` over index arithmetic.
- `verbatimModuleSyntax`: type-only imports must use `import type`.
- `exactOptionalPropertyTypes`, `noUnusedLocals` and `noUnusedParameters` are also on; unused imports fail the typecheck.

## Testing gotcha

Vitest's `toEqual` treats `-0` and `0` as different. When building expected positions by negation, write `0 - x` rather than `-x`.

## Formatting, linting and git hooks

- Prettier with `trailingComma: "none"`; `package-lock.json` is ignored.
- Husky pre-commit runs lint-staged (`lint-staged.config.js`): Prettier on staged files, `tsc --noEmit` over the whole project when any `.ts` file is staged, and `oxlint --deny-warnings` over the whole project when any `.ts` or `.js` file is staged. Both read files from disk, so an error in an unstaged file still blocks the commit.
- oxlint flags closures that capture nothing (`unicorn/consistent-function-scoping`), so test helpers such as `grid()` live at module level, not inside `describe`. It also prefers `toSorted()` over `sort()`.
- `.oxlintrc.json` lists `plugins` to add `jsdoc`. Setting `plugins` replaces oxlint's default set, so the list must keep `unicorn`, `typescript` and `oxc`; dropping one silently turns its rules off.
- JSDoc rules: `require-param`, `require-param-description`, `require-returns`, `require-returns-description` (listed by name, as they are in the `pedantic` category), and `check-tag-names` and `no-defaults` (already on through `correctness`, listed to make them explicit). Every function has a doc comment with these tags; keep it that way. The rules skip functions with no doc comment, and oxlint has no `jsdoc/check-param-names`, so a leftover `@param` for a removed parameter isn't caught: check those by hand.
- Husky pre-push runs `npm test`.
- GitHub Actions (`.github/workflows/ci.yml`) runs typecheck, lint, format:check and test:coverage on Node 22 and 26 for PRs and pushes to `main`.

## Git workflow

Each change goes on its own branch from `main` and is merged through a GitHub PR with a merge commit (repo `kanisornboo/martian-robots`). Merged branches are deleted locally and on GitHub. After merging on GitHub, update local `main` (`git pull --ff-only`) before branching again.
