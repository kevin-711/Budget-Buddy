import { render, screen, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import LoginPage from "../(public)/login/page";
import { signin } from "@/api/api";

const pushMock = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: pushMock,
  }),
}));

vi.mock("@/api/api", () => ({
  signin: vi.fn(),
}));

beforeEach(() => {
  vi.resetAllMocks();
  pushMock.mockReset();
});

afterEach(() => {
  cleanup();
});

describe("LoginPage", () => {
  it("renders the login page", () => {
    render(<LoginPage />);

    expect(screen.getByTestId("login-page")).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
  });

  it("submits the login form successfully", async () => {
    vi.mocked(signin).mockResolvedValue({} as any);

    render(<LoginPage />);
    const user = userEvent.setup();

    await user.type(screen.getByLabelText(/email/i), "test@example.com");
    await user.type(screen.getByLabelText(/password/i), "123456");
    await user.click(screen.getByRole("button", { name: /^sign in$/i }));

    expect(signin).toHaveBeenCalledWith("test@example.com", "123456");
    expect(pushMock).toHaveBeenCalledWith("/dashboard");
  });

  it("shows an error message when login fails", async () => {
    vi.mocked(signin).mockRejectedValue(new Error("Password is incorrect"));

    render(<LoginPage />);
    const user = userEvent.setup();

    await user.type(screen.getByLabelText(/email/i), "test@example.com");
    await user.type(screen.getByLabelText(/password/i), "123456");
    await user.click(screen.getByRole("button", { name: /^sign in$/i }));

    expect(
      await screen.findByText(/password is incorrect/i),
    ).toBeInTheDocument();
    expect(pushMock).not.toHaveBeenCalled();
  });
});
