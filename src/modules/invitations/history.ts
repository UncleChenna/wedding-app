import "server-only";

/** For authorized admin corrections. Caller holds the invitation row lock and passes the actor. */
export { readRsvpSnapshot, recordRsvpChange } from "./server/rsvp-history";
