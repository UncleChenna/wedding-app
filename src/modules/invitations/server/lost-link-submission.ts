import "server-only";
import { lostLinkRequestSchema, type LostLinkRequest } from "../lib/lost-link";

type SubmissionDependencies = {
  budget: () => Promise<{ status: "allowed" | "limited" | "unavailable" }>;
  save: (request: LostLinkRequest) => Promise<void>;
};
export type LostLinkSubmissionResult = {
  status: "received" | "invalid" | "retry" | "unavailable";
  message: string;
};

/** No guest lookup here; matching happens in the admin queue. */
export async function submitLostLinkRequest(
  input: unknown,
  dependencies: SubmissionDependencies,
): Promise<LostLinkSubmissionResult> {
  const unavailable: LostLinkSubmissionResult = {
    status: "unavailable",
    message: "We couldn’t save your request just now. Please try again shortly.",
  };
  try {
    const budget = await dependencies.budget();
    if (budget.status === "unavailable") return unavailable;
    if (budget.status === "limited") {
      return { status: "retry", message: "Please wait a minute before trying again." };
    }
    const parsed = lostLinkRequestSchema.safeParse(input);
    if (!parsed.success) {
      return {
        status: "invalid",
        message: "Please enter your name and a valid email or full phone number.",
      };
    }
    await dependencies.save(parsed.data);
    return {
      status: "received",
      message:
        "Thank you. Your request is with us. If we can find your invitation, we’ll help you get your link again.",
    };
  } catch {
    // DB errors may contain contact details; don't expose or log them.
    return unavailable;
  }
}
