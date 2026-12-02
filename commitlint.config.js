// Ticket commits are checked by scripts/harness/commit-rules.mjs; others use Conventional Commits.
const config = {
  extends: ["@commitlint/config-conventional"],
  ignores: [(message) => /^(?:TICKET|WED)-\d{3}: \S/.test(message)],
};

export default config;
