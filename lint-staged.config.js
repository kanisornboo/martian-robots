/** @type {import("lint-staged").Configuration} */
export default {
  // Format every staged file Prettier understands; changes are re-staged automatically.
  "*": "prettier --ignore-unknown --write",
  // Type-check the whole project when any TypeScript file is staged.
  // A function is used so lint-staged doesn't pass file names to tsc,
  // which would make tsc ignore tsconfig.json.
  "*.ts": () => "tsc --noEmit",
  // Lint the whole project when any TypeScript or JavaScript file is staged.
  // oxlint takes well under a second here, so there's no need to pass file names.
  "*.{ts,js}": () => "oxlint --deny-warnings"
};
