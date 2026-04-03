import { render, screen } from "@testing-library/react";
import Subscription from "../(protected)/(with-navbar)/subscription/page";
import { describe, it, expect, vi, beforeEach } from "vitest";
import userEvent from "@testing-library/user-event";

import * as api from "@/api/api";

// Mock the API module
vi.mock("@/api/api", () => ({
  getSubscriptions: vi.fn(),
  editSubscription: vi.fn(),
  deleteSubscription: vi.fn(),
}));

describe("Subscription Page, render", () => {
  it("renders the subscription page with mocked subscription data", async () => {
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
      totalMonthly: 30.0,
    });

    render(<Subscription />);

    const heading = await screen.findByText("Your Subscriptions");
    expect(heading).toBeInTheDocument();

    expect(await screen.findByText("Netflix")).toBeInTheDocument();
    expect(await screen.findByText("1")).toBeInTheDocument();
    expect(await screen.findByText("Netflix")).toBeInTheDocument();
    expect(await screen.findByText("$30.00")).toBeInTheDocument();
  });
});

describe("Subscription Page, edit", () => {
  it("opens edit dialog and submits changes (POST)", async () => {
    const user = userEvent.setup();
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

    (api.editSubscription as any).mockResolvedValue({ success: true });

    render(<Subscription />);

    await screen.findByText("Netflix");

    await user.click(screen.getByTestId("edit-sub-1"));
    expect(await screen.findByText("Edit Subscription")).toBeInTheDocument();
    const amountInput = screen.getByDisplayValue("15.99");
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
});

describe("Subscription Page, delete", () => {
  const mockSubscriptions = {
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
  };
  it("deletes a subscription", async () => {
    const user = userEvent.setup();
    render(<Subscription />);

    await screen.findByText("Netflix");

    await user.click(screen.getByTestId("delete-sub-1"));
    expect(api.deleteSubscription).toHaveBeenCalledWith("1");
  });
});
