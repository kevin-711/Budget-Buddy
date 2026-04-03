import { render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import * as api from "@/api/api";
import Dashboard from "../(protected)/(with-navbar)/dashboard/page";
import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("next/navigation", () => ({
  useRouter: vi.fn(() => ({ push: vi.fn() })),
}));

vi.mock("@/api/api", () => ({
  getUser: vi.fn(),
  getSubscriptions: vi.fn(),
  getBudget: vi.fn(),
  getExpenses: vi.fn(),
  getAnomalousExpense: vi.fn(),
}));

describe("Dashboard Page, Rendering", () => {
  (api.getUser as any).mockResolvedValue({
    profileType: "University Student",
  });
  (api.getSubscriptions as any).mockResolvedValue({
    subs: [
      {
        id: 1,
        name: "Netflix",
        amount: 15.99,
        billingCycle: "monthly",
        nextRenewalDate: "2025-05-15T00:00:00Z",
      },
    ],
    total: 1,
    page: 1,
    pageSize: 5,
    hasMore: false,
    totalMonthly: 15.99,
  });
  (api.getBudget as any).mockResolvedValue({
    budgets: [],
  });
  (api.getExpenses as any).mockResolvedValue({
    expenses: [],
  });

  (api.getAnomalousExpense as any).mockResolvedValue({ anomalies: [] });

  it("renders the dashboard page", async () => {
    render(<Dashboard />);

    expect(await screen.findByText("Active Subscriptions")).toBeInTheDocument();
    expect(await screen.findByText(/total spent/i)).toBeInTheDocument();
    expect(await screen.findByText(/netflix/i)).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: /ADD EXPENSE/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /VIEW SUBSCRIPTIONS/i }),
    ).toBeInTheDocument();
  });
});
