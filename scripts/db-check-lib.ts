/** Pure helpers for `scripts/db-check.ts`, unit-tested without a database. */

export interface TableRls {
  table: string;
  rlsEnabled: boolean;
}

/** Public tables without RLS, sorted. An empty table list is an error (wrong or unmigrated database). */
export function tablesMissingRls(tables: readonly TableRls[]): string[] {
  if (!tables.length) throw new Error("No public tables found: is the database migrated?");
  return tables
    .filter((t) => !t.rlsEnabled)
    .map((t) => t.table)
    .sort();
}

export interface CountsReport {
  tables: Record<string, number>;
  migrationsApplied: number;
}

/** One sorted line per table plus the migration count, so runs diff cleanly. */
export function formatCounts(report: CountsReport): string {
  const lines = Object.entries(report.tables)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([table, count]) => `${table} ${count}`);
  return `${lines.join("\n")}\n(drizzle migrations applied) ${report.migrationsApplied}\n`;
}
