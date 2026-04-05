import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import app from "../src/app";
import { Budget } from "../src/models/Budgets";
import { Expense } from "../src/models/Expenses";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../src/config";

describe("Budget Endpoints", () => {
  const mockUser = { email: "test@example.com" };
  const token = jwt.sign(mockUser, JWT_SECRET);
  const authCookie = `token=${token}`;

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe("POST /api/budget", () => {
    it("should create a budget and correctly calculate if it is exceeded", async () => {
      vi.spyOn(Budget, "findOne").mockResolvedValue(null);

      vi.spyOn(Expense, "sum").mockResolvedValue(600);

      const createSpy = vi.spyOn(Budget, "create").mockResolvedValue({
        category: "Food",
        budget: 500,
        spent: 600,
        exceeded: true,
      } as any);

      const res = await request(app)
        .post("/api/budget")
        .set("Cookie", [authCookie])
        .send({ category: "Food", budget: 500 });

      expect(res.status).toBe(201);
      expect(res.body.budget.exceeded).toBe(true);
      expect(createSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          exceeded: true,
          spent: 600,
        }),
      );
    });

    it("should return 400 if budget for category already exists", async () => {
      vi.spyOn(Budget, "findOne").mockResolvedValue({ id: 1 } as any);

      const res = await request(app)
        .post("/api/budget")
        .set("Cookie", [authCookie])
        .send({ category: "Food", budget: 500 });

      expect(res.status).toBe(400);
      expect(res.body.error).toContain("already exists");
    });
  });

  describe("GET /api/budget", () => {
    it("should fetch all budgets for the user", async () => {
      vi.spyOn(Budget, "findAndCountAll").mockResolvedValue({
        count: 1,
        rows: [{ category: "Utilities", budget: 200 }],
      } as any);

      const res = await request(app)
        .get("/api/budget")
        .set("Cookie", [authCookie]);

      expect(res.status).toBe(200);
      expect(res.body.total).toBe(1);
      expect(res.body.budgets[0].category).toBe("Utilities");
    });
  });
  describe("PATCH /api/budget", () => {
    it("should update budget limit and recalculate exceeded status", async () => {
      const mockUpdate = vi.fn();
      vi.spyOn(Budget, "findOne").mockResolvedValue({
        category: "Food",
        spent: 400,
        update: mockUpdate,
      } as any);

      const res = await request(app)
        .patch("/api/budget")
        .set("Cookie", [authCookie])
        .send({ category: "Food", budget: 300 });

      expect(res.status).toBe(200);
      expect(mockUpdate).toHaveBeenCalledWith(
        expect.objectContaining({
          budget: 300,
          exceeded: true,
        }),
      );
    });

    it("should return 404 if budget category doesn't exist", async () => {
      vi.spyOn(Budget, "findOne").mockResolvedValue(null);

      const res = await request(app)
        .patch("/api/budget")
        .set("Cookie", [authCookie])
        .send({ category: "Missing", budget: 100 });

      expect(res.status).toBe(404);
    });

    it("should return 400 for invalid budget amounts (NaN or negative)", async () => {
      vi.spyOn(Budget, "findOne").mockResolvedValue({
        category: "Food",
        spent: 100,
      } as any);

      const res = await request(app)
        .patch("/api/budget")
        .set("Cookie", [authCookie])
        .send({ category: "Food", budget: "not-a-number" });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe("Invalid budget amount.");
    });

    it("should set exceeded to false when budget is increased above spent amount", async () => {
      const mockUpdate = vi.fn();
      vi.spyOn(Budget, "findOne").mockResolvedValue({
        category: "Entertainment",
        spent: 150,
        exceeded: true,
        update: mockUpdate,
      } as any);

      const res = await request(app)
        .patch("/api/budget")
        .set("Cookie", [authCookie])
        .send({ category: "Entertainment", budget: 200 });

      expect(res.status).toBe(200);
      expect(mockUpdate).toHaveBeenCalledWith(
        expect.objectContaining({
          budget: 200,
          exceeded: false,
        }),
      );
    });
  });

  describe("DELETE /api/budget", () => {
    it("should delete a budget category successfully", async () => {
      const mockDestroy = vi.fn();
      vi.spyOn(Budget, "findOne").mockResolvedValue({
        category: "Food",
        destroy: mockDestroy,
      } as any);

      const res = await request(app)
        .delete("/api/budget")
        .set("Cookie", [authCookie])
        .send({ category: "Food" });

      expect(res.status).toBe(200);
      expect(res.body.message).toBe("Budget deleted successfully");
      expect(mockDestroy).toHaveBeenCalled();
    });

    it("should return 400 if category is missing in request body", async () => {
      const res = await request(app)
        .delete("/api/budget")
        .set("Cookie", [authCookie])
        .send({});

      expect(res.status).toBe(400);
      expect(res.body.error).toBe("Missing category");
    });
  });
});
