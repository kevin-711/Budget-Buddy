import { render, screen, waitFor, within } from "@testing-library/react";
import Subscription from "../(protected)/(with-navbar)/subscription/page";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import userEvent from "@testing-library/user-event";

import * as api from "@/api/api";

vi.mock("@/api/api", () => ({
  getSubscriptions: vi.fn(),
  editSubscription: vi.fn(),
  deleteSubscription: vi.fn(),
  addSubscription: vi.fn(),
}));

describe("Subscription Page, render", () => {
  it("no sub", async () => {
    (api.getSubscriptions as any).mockResolvedValue({
      subs: [],
      total: 0,
      page: 1,
      pageSize: 5,
      hasMore: false,
      totalMonthly: 0,
    });

    render(<Subscription />);

    expect(await screen.findByText("Your Subscriptions")).toBeInTheDocument();
    //check more than one
    const m1 = await screen.findAllByText("$0.00");
    expect(m1.length).toBeGreaterThan(0);

    expect(screen.queryByText("Netflix")).not.toBeInTheDocument();
    expect(screen.queryByText("Amazon")).not.toBeInTheDocument();
  });
  it("subscription overview", async () => {
    (api.getSubscriptions as any).mockResolvedValue({
      subs: [
        {
          id: 1,
          name: "Netflix",
          amount: 16,
          billingCycle: "monthly",
          nextRenewalDate: "2025-05-15T00:00:00Z",
        },
        {
          id: 2,
          name: "Amazon",
          amount: 11,
          billingCycle: "monthly",
          nextRenewalDate: "2025-05-15T00:00:00Z",
        },
      ],
      total: 2,
      page: 1,
      pageSize: 5,
      hasMore: false,
      totalMonthly: 27.0,
    });

    render(<Subscription />);
    const heading = await screen.findByText("Your Subscriptions");
    expect(heading).toBeInTheDocument();
    expect(await screen.findByText("Netflix")).toBeInTheDocument();
    expect(await screen.findByText("2")).toBeInTheDocument();
    expect(await screen.findByText("Amazon")).toBeInTheDocument();
    expect(await screen.findByText("$27.00")).toBeInTheDocument();
  });
});

describe("Subscription Page, add, edit, delete", () => {
  beforeEach(() => {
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
  });
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("add a subscription", async () => {
    (api.getSubscriptions as any).mockResolvedValue({
      subs: [],
      total: 0,
      page: 1,
      pageSize: 5,
      hasMore: false,
      totalMonthly: 0,
    });
    (api.addSubscription as any).mockResolvedValue({ success: true });

    render(<Subscription />);
    await screen.findByText("Your Subscriptions");
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: /add subscription/i }));

    const dialog = await screen.findByRole("dialog");

    expect(within(dialog).getByText("Add Subscription")).toBeInTheDocument();

    await user.type(
      within(dialog).getByPlaceholderText(/subscription name/i),
      "Netflix",
    );
    await user.type(within(dialog).getByPlaceholderText("0.00"), "15.99");
    await user.selectOptions(
      within(dialog).getByDisplayValue(/monthly/i),
      "monthly",
    );

    await user.click(within(dialog).getByRole("button", { name: /save/i }));
    expect(
      await screen.findByText("Successfully added subscription!"),
    ).toBeInTheDocument();

    expect(api.addSubscription).toHaveBeenCalledWith(
      "Netflix",
      15.99,
      expect.any(Date),
      "monthly",
      expect.any(Date),
    );
  });

  it("edit a subscription", async () => {
    const user = userEvent.setup();
    (api.editSubscription as any).mockResolvedValue({ success: true });
    render(<Subscription />);
    await screen.findByText("Netflix");
    await user.click(screen.getByTestId("edit-sub-1"));
    expect(await screen.findByText("Edit Subscription")).toBeInTheDocument();
    const amountInput = screen.getByPlaceholderText("0.00");
    await user.clear(amountInput);
    await user.type(amountInput, "19.99");
    await user.click(screen.getByRole("button", { name: /save/i }));
    expect(
      await screen.findByText("Successfully edited subscription!"),
    ).toBeInTheDocument();
    expect(api.editSubscription).toHaveBeenCalledWith(
      1,
      "Netflix",
      19.99,
      expect.any(Date),
      "monthly",
      expect.any(Date),
      null,
    );
  });
  it("delete a subscription", async () => {
    const user = userEvent.setup();
    (api.deleteSubscription as any).mockResolvedValue({ success: true });
    render(<Subscription />);
    await screen.findByText("Netflix");
    await user.click(screen.getByTestId("delete-sub-1"));
    expect(api.deleteSubscription).toHaveBeenCalledWith("1");
  });
});
