import { z } from "zod";

/** Allowlists strip unknown fields. Not authorization. */
export const gateGuestProjectionSchema = z.object({
  name: z.string(),
  isPrimary: z.boolean(),
});
const dietaryGuestProjectionSchema = gateGuestProjectionSchema.extend({
  dietaryNotes: z.string().nullable().optional(),
});

/** Resolve the role from the live session, never a request parameter. */
export function projectGuestForRole(role: unknown, guest: unknown) {
  if (role === "admin" || role === "kitchen") return dietaryGuestProjectionSchema.parse(guest);
  if (role === "gate") return gateGuestProjectionSchema.parse(guest);
  return null;
}

const orderInstructionProjectionSchema = z.object({
  table: z.number().int().positive(),
  items: z.array(z.object({ quantity: z.number().int().positive(), name: z.string() })),
  note: z.string().nullable().optional(),
});

/**
 * Operational notes for the selected station. `note` comes only from orders.notes, never RSVP dietary
 * data. Caller handles filtering and authorization.
 */
export function projectOrderInstructionForRole(role: unknown, order: unknown) {
  if (role !== "admin" && role !== "kitchen" && role !== "bar") return null;
  return orderInstructionProjectionSchema.parse(order);
}
