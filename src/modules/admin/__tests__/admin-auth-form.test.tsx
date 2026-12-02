// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { ToastProvider } from "@/modules/shared/components/ui/toast";
import type { AdminAuthState } from "../lib/auth-state";

const signIn = vi.fn<(previous: AdminAuthState, form: FormData) => Promise<AdminAuthState>>();
vi.mock("../server/auth-actions", () => ({
  adminSignInAction: (previous: AdminAuthState, form: FormData) => signIn(previous, form),
  adminSignOutAction: vi.fn(),
}));
const { AdminAuthForm } = await import("../components/admin-auth-form");

beforeEach(() => {
  Object.defineProperty(HTMLDialogElement.prototype, "showModal", {
    configurable: true,
    value(this: HTMLDialogElement) {
      this.setAttribute("open", "");
    },
  });
  Object.defineProperty(HTMLDialogElement.prototype, "close", {
    configurable: true,
    value(this: HTMLDialogElement) {
      this.removeAttribute("open");
    },
  });
});
afterEach(() => {
  cleanup();
  signIn.mockReset();
  Reflect.deleteProperty(HTMLDialogElement.prototype, "showModal");
  Reflect.deleteProperty(HTMLDialogElement.prototype, "close");
});

function renderForm() {
  return render(
    <ToastProvider>
      <AdminAuthForm initials={["U", "A"]} />
    </ToastProvider>,
  );
}

async function submit(button: HTMLElement) {
  await act(async () => {
    fireEvent.click(button);
  });
}

it("asks only for an email, then takes the code in a sheet", async () => {
  signIn.mockResolvedValueOnce({ status: "code-sent", email: "a@example.com", message: "Sent." });
  renderForm();
  expect(screen.queryByLabelText("Sign-in code")).toBeNull();
  fireEvent.change(screen.getByLabelText("Email address"), {
    target: { value: "a@example.com" },
  });
  await submit(screen.getByRole("button", { name: "Send code" }));

  const dialog = await screen.findByRole("dialog");
  expect(dialog).toHaveTextContent("a@example.com");
  expect(screen.getByLabelText("Sign-in code")).toHaveFocus();
  // The sheet already says the code was sent.
  expect(screen.queryByText("Sent.")).toBeNull();
});

it("shows a wrong code inside the sheet and the result as a page", async () => {
  signIn
    .mockResolvedValueOnce({ status: "code-sent", email: "a@example.com", message: "Sent." })
    .mockResolvedValueOnce({ status: "error", email: "a@example.com", message: "Wrong code." })
    .mockResolvedValueOnce({ status: "signed-in", message: "You’re signed in." });
  renderForm();
  fireEvent.change(screen.getByLabelText("Email address"), {
    target: { value: "a@example.com" },
  });
  await submit(screen.getByRole("button", { name: "Send code" }));
  fireEvent.change(await screen.findByLabelText("Sign-in code"), { target: { value: "111111" } });
  await submit(screen.getByRole("button", { name: "Verify code" }));
  await waitFor(() => expect(screen.getByRole("dialog")).toHaveTextContent("Wrong code."));
  expect(screen.getByLabelText("Sign-in code")).toHaveAttribute("aria-invalid", "true");

  fireEvent.change(screen.getByLabelText("Sign-in code"), { target: { value: "123456" } });
  await submit(screen.getByRole("button", { name: "Verify code" }));
  expect(
    await screen.findByRole("heading", { level: 1, name: "You’re signed in" }),
  ).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Continue" })).toHaveAttribute("href", "/admin");
});

it("toasts an email-step error and keeps what was typed", async () => {
  signIn.mockResolvedValueOnce({ status: "error", message: "Not on the list." });
  renderForm();
  fireEvent.change(screen.getByLabelText("Email address"), {
    target: { value: "nope@example.com" },
  });
  await submit(screen.getByRole("button", { name: "Send code" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Not on the list.");
  expect(screen.getByLabelText("Email address")).toHaveValue("nope@example.com");
  expect(screen.queryByRole("dialog")).toBeNull();
});
