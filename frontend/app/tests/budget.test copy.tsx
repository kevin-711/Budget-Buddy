import { render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import * as api from "@/api/api";
import Budget from "../(protected)/(with-navbar)/budget/page";
import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("next/navigation", () => ({
  useRouter: vi.fn(() => ({ push: vi.fn() })),
}));

vi.mock("@/api/api", () => ({
  getBudget: vi.fn(),
  addBudget: vi.fn(),
  editBudget: vi.fn(),
  deleteBudget: vi.fn(),
}));

describe("Dashboard Page, Rendering", () => {
  it("renders budget page", async () => {
    (api.getBudget as any).mockResolvedValue({
      budgets: [
        { category: "Food", budget: 500, spent: 320, exceeded: false },
        { category: "Transport", budget: 200, spent: 250, exceeded: true },
        { category: "Entertainment", budget: 150, spent: 80, exceeded: false },
      ],
    });

    render(<Budget />);
    await waitFor(() => {
      expect(screen.getByText("Budget Overview")).toBeInTheDocument();
    });
    expect(screen.getByText("Food")).toBeInTheDocument();
    expect(screen.getByText("Transport")).toBeInTheDocument();
    expect(screen.getByText("Entertainment")).toBeInTheDocument();
    expect(screen.getByText("$320.00 of $500.00")).toBeInTheDocument();
    expect(screen.getByText("$250.00 of $200.00")).toBeInTheDocument();
  });
});
