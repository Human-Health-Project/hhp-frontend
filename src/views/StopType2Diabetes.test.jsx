import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "@/services/api";
import StopType2Diabetes from "./StopType2Diabetes";

vi.mock("@/services/api", () => ({
  api: { signUpForType2Diabetes: vi.fn() },
}));

async function fillAndSubmit(user) {
  await user.type(screen.getByLabelText(/first name/i), "  Ada ");
  await user.type(screen.getByLabelText(/last name/i), "Lovelace");
  await user.type(screen.getByLabelText(/email/i), "ada@example.com");
  await user.selectOptions(screen.getByLabelText(/country/i), "United Kingdom of Great Britain and Northern Ireland");
  await user.click(screen.getByRole("button", { name: /notify me|sign up|submit/i }));
}

describe("Stop Type 2 Diabetes signup form", () => {
  beforeEach(() => {
    api.signUpForType2Diabetes.mockReset();
  });

  it("sends trimmed name, email and country, then shows a success message", async () => {
    const user = userEvent.setup();
    api.signUpForType2Diabetes.mockResolvedValue({});
    render(<StopType2Diabetes />);

    await fillAndSubmit(user);

    expect(api.signUpForType2Diabetes).toHaveBeenCalledWith({
      first_name: "Ada",
      last_name: "Lovelace",
      email: "ada@example.com",
      country: "United Kingdom of Great Britain and Northern Ireland",
    });
    expect(await screen.findByRole("status")).toHaveTextContent(/we’ll notify you/i);
    expect(screen.getByLabelText(/first name/i)).toHaveValue("");
  });

  it("tells the user when the email is already registered", async () => {
    const user = userEvent.setup();
    api.signUpForType2Diabetes.mockRejectedValue({
      status: 422,
      errors: { email: ["The email has already been taken."] },
    });
    render(<StopType2Diabetes />);

    await fillAndSubmit(user);

    expect(await screen.findByRole("alert")).toHaveTextContent("This email is already registered.");
  });

  it("shows a general error when the request fails", async () => {
    const user = userEvent.setup();
    api.signUpForType2Diabetes.mockRejectedValue(new Error("Network down"));
    render(<StopType2Diabetes />);

    await fillAndSubmit(user);

    expect(await screen.findByRole("alert")).toHaveTextContent("Network down");
    // The form keeps what the user typed so they can fix it and try again.
    expect(screen.getByLabelText(/first name/i)).toHaveValue("  Ada ");
  });

  it("does not send anything when a field is empty", async () => {
    const user = userEvent.setup();
    render(<StopType2Diabetes />);

    await user.type(screen.getByLabelText(/first name/i), "Ada");
    await user.click(screen.getByRole("button", { name: /notify me|sign up|submit/i }));

    expect(api.signUpForType2Diabetes).not.toHaveBeenCalled();
  });
});
