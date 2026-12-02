"use client";

import { Button } from "./ui";

/** Reloads the page the guest wanted. */
export function RetryButton() {
  return (
    <Button size="lg" fullWidth className="sm:w-auto" onClick={() => window.location.reload()}>
      Try again
    </Button>
  );
}
