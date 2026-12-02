"use client";
import { useActionFeedback } from "@/modules/shared/components/use-action-feedback";
import { appRoutes } from "@/modules/shared/lib/routes";
import Link from "next/link";
import { useActionState, useEffect, useId, useState } from "react";
import { Button, buttonClassName } from "@/modules/shared/components/ui/button";
import { Input } from "@/modules/shared/components/ui/input";
import { Sheet } from "@/modules/shared/components/ui/sheet";
import { CenteredPanel, panelLinkClassName } from "@/modules/shared/components/ui/centered-panel";
import { Monogram } from "@/modules/shared/components/ui/decorations";
import { initialAdminAuthState, type AdminAuthState } from "../lib/auth-state";
import { adminSignInAction, adminSignOutAction } from "../server/auth-actions";

const textButtonClassName = `${panelLinkClassName} cursor-pointer rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring disabled:opacity-60`;

export function AdminAuthForm({
  signOut = false,
  initials,
}: {
  signOut?: boolean;
  initials?: readonly [string, string];
}) {
  const [state, action, pending] = useActionState(
    signOut ? adminSignOutAction : adminSignInAction,
    initialAdminAuthState,
  );
  const emailId = useId();
  const codeId = useId();
  // Where the last submission came from: the page or the code sheet.
  const [origin, setOrigin] = useState<"page" | "sheet">("page");
  // `typed` is the field (controlled so React's form reset can't clear it); `email` got the code.
  const [typed, setTyped] = useState("");
  const [email, setEmail] = useState("");
  const [codeOpen, setCodeOpen] = useState(false);
  const [codeError, setCodeError] = useState("");
  const [resent, setResent] = useState(false);
  const [seen, setSeen] = useState<AdminAuthState>(state);
  if (seen !== state) {
    setSeen(state);
    if (state.status === "code-sent" && state.email) {
      setEmail(state.email);
      setCodeOpen(true);
      setCodeError("");
      setResent(origin === "sheet");
    } else if (origin === "sheet" && state.status === "error") {
      setCodeError(state.message);
      setResent(false);
    } else if (state.status === "signed-in") {
      setCodeOpen(false);
    }
  }
  // The sheet shows its own results; toasts would sit behind its backdrop.
  const inSheet = origin === "sheet" && state.status !== "signed-in";
  useActionFeedback(state.status === "code-sent" || inSheet ? initialAdminAuthState : state);

  useEffect(() => {
    if (origin === "page" && state.status === "error") document.getElementById(emailId)?.focus();
  }, [state, origin, emailId]);
  useEffect(() => {
    // showModal focuses the close button first; start on the code instead.
    if (codeOpen) document.getElementById(codeId)?.focus();
  }, [codeOpen, codeId]);

  const finished = state.status === "signed-in" || state.status === "signed-out";
  const title = finished
    ? state.status === "signed-in"
      ? "You’re signed in"
      : "You’re signed out"
    : signOut
      ? "Sign out"
      : "Welcome back";
  const description = finished
    ? state.status === "signed-in"
      ? "Continue to the control room."
      : "See you soon."
    : signOut
      ? "Finish your session on this device."
      : "Enter your invited email and we’ll send you a sign-in code.";

  return (
    <CenteredPanel
      variant="staff"
      compact={!signOut}
      mark={initials ? <Monogram initials={initials} size="sm" /> : undefined}
      eyebrow={signOut ? "Wedding admin" : undefined}
      title={title}
      description={description}
      footer={
        !finished && (
          <Link
            href={signOut ? appRoutes.admin.path : appRoutes.home.path}
            className={panelLinkClassName}
          >
            {signOut ? "Back to control room" : "Back to our day"}
          </Link>
        )
      }
    >
      {finished ? (
        <div className="flex flex-col items-center gap-4">
          <Link
            href={state.status === "signed-in" ? appRoutes.admin.path : appRoutes.adminSignIn.path}
            className={buttonClassName({ size: "lg", fullWidth: true })}
          >
            {state.status === "signed-in" ? "Continue" : "Sign in again"}
          </Link>
          {state.status === "signed-in" && (
            <Link className={panelLinkClassName} href={appRoutes.adminSignOut.path}>
              Sign out
            </Link>
          )}
        </div>
      ) : (
        <form
          action={action}
          onSubmit={() => setOrigin("page")}
          className="flex flex-col gap-6 [&_input]:text-lg [&_label]:text-lg"
        >
          {!signOut && (
            <Input
              id={emailId}
              label="Email address"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              required
              maxLength={254}
              value={typed}
              onChange={(event) => setTyped(event.target.value)}
            />
          )}
          <div className="flex flex-col items-center gap-2">
            <Button
              type="submit"
              name="intent"
              value="send"
              size="lg"
              fullWidth
              disabled={pending}
              aria-busy={pending && origin === "page"}
            >
              {pending && origin === "page" ? "Please wait…" : signOut ? "Sign out" : "Send code"}
            </Button>
            {!signOut && email && !codeOpen && (
              <button
                type="button"
                className={textButtonClassName}
                onClick={() => setCodeOpen(true)}
              >
                I already have a code
              </button>
            )}
          </div>
        </form>
      )}
      {!signOut && (
        <Sheet
          open={codeOpen}
          onOpenChange={setCodeOpen}
          title="Enter your code"
          className="[overflow-wrap:anywhere]"
        >
          {codeOpen && (
            <form
              action={action}
              onSubmit={() => setOrigin("sheet")}
              className="flex flex-col gap-5 [&_input]:text-lg [&_label]:text-lg"
            >
              <p className="-mt-2 text-lg leading-relaxed text-muted-foreground">
                We sent it to <span className="font-medium text-foreground">{email}</span>. It can
                take a minute to arrive.
              </p>
              <input type="hidden" name="email" value={email} />
              <Input
                id={codeId}
                label="Sign-in code"
                name="code"
                inputMode="numeric"
                autoComplete="one-time-code"
                required
                pattern="[0-9]{6,8}"
                minLength={6}
                maxLength={8}
                error={codeError || undefined}
                hint={resent ? "We sent you a new code." : undefined}
                className="text-center font-medium tracking-[0.3em] tabular-nums"
              />
              <Button
                type="submit"
                name="intent"
                value="verify"
                size="lg"
                fullWidth
                disabled={pending}
                aria-busy={pending}
              >
                {pending ? "Please wait…" : "Verify code"}
              </Button>
              <div className="flex flex-wrap items-center justify-center gap-x-6">
                <button
                  type="submit"
                  name="intent"
                  value="send"
                  formNoValidate
                  disabled={pending}
                  className={textButtonClassName}
                >
                  Send a new code
                </button>
                <button
                  type="button"
                  className={textButtonClassName}
                  onClick={() => {
                    setCodeOpen(false);
                    setEmail("");
                    setTyped("");
                    // After the dialog's own focus restore.
                    setTimeout(() => document.getElementById(emailId)?.focus());
                  }}
                >
                  Use another email
                </button>
              </div>
            </form>
          )}
        </Sheet>
      )}
    </CenteredPanel>
  );
}
