/**
 * Env for running git in throwaway repos. Hooks export GIT_DIR and friends, so a bare `git init`
 * in a temp dir would act on the real repo. Always spawn git with this env.
 */
export function isolatedGitEnv(extra: Record<string, string> = {}): NodeJS.ProcessEnv {
  const env = Object.fromEntries(
    Object.entries(process.env).filter(([key]) => !key.startsWith("GIT_")),
  );
  return { ...env, NODE_ENV: process.env.NODE_ENV, GIT_CONFIG_NOSYSTEM: "1", ...extra };
}
