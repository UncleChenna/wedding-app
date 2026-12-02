import "server-only";

import { parseServerEnv } from "../lib/env/schema";

/** Server-only env; importing it client-side fails the build. */
export const serverEnv = parseServerEnv(process.env);
