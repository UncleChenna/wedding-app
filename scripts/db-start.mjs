#!/usr/bin/env node
process.argv[2] = "start";
await import("./db-local.mjs");
