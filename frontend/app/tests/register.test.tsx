import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";
import RegisterPage from "../(public)/register/page";
import { signup } from "@/api/api";

const pushMock = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: pushMock,
  }),
}));

vi.mock("@/api/api", () => ({
  signup: vi.fn(),
}));

beforeEach(() => {
  vi.resetAllMocks();
  pushMock.mockReset();
});

describe("RegisterPage", () => {
  it("renders the register page", () => {
    render(<RegisterPage />);

    expect(screen.getByTestId("register-page")).toBeInTheDocument();
    expect(screen.getByLabelText(/full name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^password/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/confirm password/i)).toBeInTheDocument();
  });

  it("submits the register form successfully", async () => {
    vi.mocked(signup).mockResolvedValue({} as any);

    render(<RegisterPage />);
    const user = userEvent.setup();

    await user.type(screen.getByLabelText(/full name/i), "Test User");
    await user.type(screen.getByLabelText(/email/i), "test@example.com");
    await user.type(screen.getByLabelText(/^password/i), "12345678");
    await user.type(screen.getByLabelText(/confirm password/i), "12345678");

    await user.click(screen.getByRole("button", { name: /sign up/i }));

    expect(signup).toHaveBeenCalledWith(
      "Test User",
      "test@example.com",
      "12345678",
      "University Students",
    );
    expect(pushMock).toHaveBeenCalledWith("/usertype");
  });
  it("shows an error message when signup fails", async () => {
    vi.mocked(signup).mockRejectedValue(
      new Error("An account with this email already exists"),
    );

    render(<RegisterPage />);
    const user = userEvent.setup();

    await user.type(screen.getByLabelText(/full name/i), "Test User");
    await user.type(screen.getByLabelText(/email/i), "test@example.com");
    await user.type(screen.getByLabelText(/^password/i), "12345678");
    await user.type(screen.getByLabelText(/confirm password/i), "12345678");
    await user.click(screen.getByRole("button", { name: /sign up/i }));

    expect(
      await screen.findByText(/An account with this email already exists/i),
    ).toBeInTheDocument();
    expect(pushMock).not.toHaveBeenCalled();
  });
});
