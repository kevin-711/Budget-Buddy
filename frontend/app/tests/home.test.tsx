import { render, waitFor, screen } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";

import HomePage from "../page";
import { getUser } from "@/api/api";

const pushMock = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: pushMock,
  }),
}));

vi.mock("@/api/api", () => ({
  getUser: vi.fn(),
}));

describe("HomePage", () => {
  it("renders loading initially", () => {
    vi.mocked(getUser).mockReturnValue(new Promise(() => {}));

    render(<HomePage />);

    expect(screen.getByText(/loading/i)).toBeInTheDocument();
  });

  it("renders homepage when no user is logged in", async () => {
    vi.mocked(getUser).mockRejectedValue(new Error("Not logged in"));

    render(<HomePage />);

    expect(await screen.findByRole("main")).toBeInTheDocument();
  });

  it("redirects to dashboard when user is logged in", async () => {
    vi.mocked(getUser).mockResolvedValue({
      email: "test@example.com",
      fullName: "Test User",
    } as any);

    render(<HomePage />);

    await waitFor(() => {
      expect(pushMock).toHaveBeenCalled();
    });
  });
});
