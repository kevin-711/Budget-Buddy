import { render, screen, waitFor, within } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import * as api from "@/api/api";
import Budget from "../(protected)/(with-navbar)/budget/page";
import { describe, it, expect, vi, beforeEach } from "vitest";
import userEvent from "@testing-library/user-event";

vi.mock("next/navigation", () => ({
  useRouter: vi.fn(() => ({ push: vi.fn() })),
}));

vi.mock("@/api/api", () => ({
  getBudget: vi.fn(),
  addBudget: vi.fn(),
  editBudget: vi.fn(),
  deleteBudget: vi.fn(),
}));

describe("Budget page, rendering", () => {
  it("renders budget page", async () => {
    render(<Budget />);
    await waitFor(() => {
      expect(screen.getByText("Budgets")).toBeInTheDocument();
    });
    expect(screen.getByText("Total Budget")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /new budget/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /log an expense/i }),
    ).toBeInTheDocument();
  });
  it("add some budgets and shows on overview", async () => {
    (api.getBudget as any).mockResolvedValue({
      budgets: [
        { category: "Food", budget: 500, spent: 320, exceeded: false },
        { category: "Transport", budget: 200, spent: 250, exceeded: true },
        { category: "Entertainment", budget: 150, spent: 80, exceeded: false },
      ],
    });
    render(<Budget />);
    await waitFor(() => {
      expect(screen.getByText("Budgets")).toBeInTheDocument();
    });
    expect(screen.getByText("Food")).toBeInTheDocument();
    expect(screen.getByText("Transport")).toBeInTheDocument();
    expect(screen.getByText("Entertainment")).toBeInTheDocument();
    expect(screen.getByText("$320.00")).toBeInTheDocument();
    expect(screen.getByText("$500.00")).toBeInTheDocument();
    expect(screen.getByText("$250.00")).toBeInTheDocument();
    expect(screen.getByText("$200.00")).toBeInTheDocument();
  });
});

describe("Budget page, adding, editing, deleting budget", () => {
  it("add a buget, food, 500, using the form", async () => {
    (api.getBudget as any).mockResolvedValue({
      budgets: [],
    });
    render(<Budget />);
    await waitFor(() => {
      expect(screen.getByText("Budgets")).toBeInTheDocument();
    });
    expect(
      screen.queryByRole("button", { name: /edit/i }),
    ).not.toBeInTheDocument();
    const user = userEvent.setup();
    expect(
      screen.getByRole("button", { name: /new budget/i }),
    ).toBeInTheDocument();
    const button = screen.getByRole("button", { name: /new budget/i });
    await user.click(button);
    const dialog = await screen.findByRole("dialog");
    const categorySelect = within(dialog).getByRole("combobox");
    await user.click(categorySelect);
    await user.click(await screen.findByRole("option", { name: "Food" }));
    const budgetInput = within(dialog).getByPlaceholderText("0.00");
    await user.type(budgetInput, "500");
    await user.click(within(dialog).getByRole("button", { name: /save/i }));

    expect(api.addBudget).toHaveBeenCalledWith("Food", 500);

    expect(api.getBudget).toHaveBeenCalled();
  });
  it("edit a budget, food, changing 500 to 400", async () => {
    (api.getBudget as any).mockResolvedValue({
      budgets: [{ category: "Food", budget: 500, spent: 320, exceeded: false }],
    });
    (api.editBudget as any).mockResolvedValue({});
    render(<Budget />);
    await waitFor(() => {
      expect(screen.getByText("Budgets")).toBeInTheDocument();
    });
    expect(screen.getByText("Food")).toBeInTheDocument();
    expect(screen.getByText("$320.00")).toBeInTheDocument();
    expect(screen.getByText("$500.00")).toBeInTheDocument();
    const user = userEvent.setup();
    const button = screen.getByRole("button", { name: /edit/i });
    await user.click(button);
    expect(screen.getByText("Edit Budget")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /save/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /cancel/i })).toBeInTheDocument();
    const budgetInput = screen.getByPlaceholderText("0.00");
    await user.clear(budgetInput);
    await user.type(budgetInput, "400");

    const save = screen.getByRole("button", { name: /save/i });
    await user.click(save);

    expect(api.editBudget).toHaveBeenCalledWith("Food", 400);

    expect(api.getBudget).toHaveBeenCalled();
  });

  it("delete a budget, food, 500", async () => {
    (api.getBudget as any).mockResolvedValue({
      budgets: [{ category: "Food", budget: 500, spent: 320, exceeded: false }],
    });
    (api.deleteBudget as any).mockResolvedValue({});
    render(<Budget />);
    await waitFor(() => {
      expect(screen.getByText("Food")).toBeInTheDocument();
    });
    const deletebtn = screen.getByRole("button", { name: /delete/i });
    const user = userEvent.setup();
    await user.click(deletebtn);

    expect(api.deleteBudget).toHaveBeenCalledWith("Food");

    expect(api.getBudget).toHaveBeenCalled();
  });
});
