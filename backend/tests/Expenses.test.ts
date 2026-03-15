import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import app from "../app";
import { Expense } from "../src/models/Expenses";
import { TransactionFactory } from "../src/models/TransactionFactory";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../src/config";

describe("Expense Endpoints", () => {
  const mockUser = { email: "test@example.com" };
  const token = jwt.sign(mockUser, JWT_SECRET);
  const authHeader = `token=${token}`;

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe("POST /api/expense/", () => {
    it("should create a normal expense successfully", async () => {
      const factorySpy = vi
        .spyOn(TransactionFactory, "createTransaction")
        .mockReturnValue({
          amount: 50,
          name: "Grocery",
          category: "Food",
        } as any);

      const createSpy = vi.spyOn(Expense, "create").mockResolvedValue({
        id: 1,
        amount: 50,
        name: "Grocery",
        category: "Food",
        userEmail: "test@example.com",
      } as any);

      const res = await request(app)
        .post("/api/expense/")
        .set("Cookie", [authHeader])
        .send({
          amount: 50,
          name: "Grocery",
          category: "Food",
          date: "2024-03-15",
        });

      expect(res.status).toBe(201);
      expect(res.body.expense.name).toBe("Grocery");
      expect(factorySpy).toHaveBeenCalled();
      expect(createSpy).toHaveBeenCalled();
    });

    it("should return 400 if information is missing", async () => {
      const res = await request(app)
        .post("/api/expense/")
        .set("Cookie", [authHeader])
        .send({ amount: 50 });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe("Missing information");
    });
  });

  describe("GET /api/expense/", () => {
    it("should fetch all expenses for the user", async () => {
      const findSpy = vi.spyOn(Expense, "findAndCountAll").mockResolvedValue({
        count: 1,
        rows: [{ id: 1, name: "Rent", amount: 1000 }],
      } as any);

      const res = await request(app)
        .get("/api/expense/")
        .set("Cookie", [authHeader]);

      expect(res.status).toBe(200);
      expect(res.body.total).toBe(1);
      expect(res.body.expenses).toHaveLength(1);
      expect(findSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { userEmail: "test@example.com" },
        }),
      );
    });
  });

  describe("PUT /api/expense/:id", () => {
    it("should update an existing expense", async () => {
      const mockUpdate = vi.fn().mockResolvedValue(true);
      vi.spyOn(Expense, "findOne").mockResolvedValue({
        id: "exp_123",
        userEmail: "test@example.com",
        update: mockUpdate,
      } as any);

      const res = await request(app)
        .put("/api/expense/exp_123")
        .set("Cookie", [authHeader])
        .send({ amount: 75 });

      expect(res.status).toBe(200);
      expect(mockUpdate).toHaveBeenCalledWith(
        expect.objectContaining({ amount: 75 }),
      );
    });

    it("should return 404 if expense doesn't exist", async () => {
      vi.spyOn(Expense, "findOne").mockResolvedValue(null);

      const res = await request(app)
        .put("/api/expense/999")
        .set("Cookie", [authHeader])
        .send({ amount: 100 });

      expect(res.status).toBe(404);
    });
  });

  describe("DELETE /api/expense/:id", () => {
    it("should delete the expense and return 200", async () => {
      const destroySpy = vi.spyOn(Expense, "destroy").mockResolvedValue(1);

      const res = await request(app)
        .delete("/api/expense/exp_123")
        .set("Cookie", [authHeader]);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(destroySpy).toHaveBeenCalled();
    });
  });

  describe("GET /api/expense/subscriptions", () => {
    it("should fetch subscription list and total monthly sum", async () => {
      vi.spyOn(Expense, "sum").mockResolvedValue(150);
      vi.spyOn(Expense, "findAndCountAll").mockResolvedValue({
        count: 1,
        rows: [{ name: "Netflix", amount: 15, category: "Subscription" }],
      } as any);

      const res = await request(app)
        .get("/api/expense/subscriptions?page=1&pageSize=5")
        .set("Cookie", [authHeader]);

      expect(res.status).toBe(200);
      expect(res.body.totalMonthly).toBe(150);
      expect(res.body.subs).toHaveLength(1);
    });
  });
});
