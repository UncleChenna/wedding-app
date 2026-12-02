#!/usr/bin/env node
/**
 * Starts this worktree's Supabase stack on first use (called by db:migrate, db:seed, db:reset).
 * No-op outside a managed worktree.
 */
import { existsSync } from "node:fs";
import { join } from "node:path";
import { cli, entry, pnpm, root, run } from "./harness/io.mjs";

/** Start only in a managed worktree whose stack isn't running. */
export function needsStart({ managed, running }) {
  return managed && !running;
}

function stackRunning(cwd) {
  try {
    run(
      "pnpm",
      [
        "exec",
        "supabase",
        "status",
        "--workdir",
        join(cwd, ".harness/supabase-project"),
        "-o",
        "json",
      ],
      { cwd },
    );
    return true;
  } catch {
    return false;
  }
}

if (entry(import.meta.url))
  cli(async () => {
    const cwd = root();
    const managed = existsSync(join(cwd, ".harness/worktree.json"));
    if (!needsStart({ managed, running: managed && stackRunning(cwd) })) return;
    console.log("This worktree's database isn't running yet; starting it (first use)…");
    pnpm(["db:start"], cwd);
  });
