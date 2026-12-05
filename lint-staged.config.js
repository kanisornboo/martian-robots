/** @type {import("lint-staged").Configuration} */
export default {
  // Format every staged file Prettier understands; changes are re-staged automatically.
  "*": "prettier --ignore-unknown --write",
  // Type-check the whole project when any TypeScript file is staged.
  // A function is used so lint-staged doesn't pass file names to tsc,
  // which would make tsc ignore tsconfig.json.
  "*.ts": () => "tsc --noEmit"
};
