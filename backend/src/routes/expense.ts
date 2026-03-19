import express, { Request, Response } from "express";
import { Expense } from "../models/Expenses";
import { isAuthenticated, AuthRequest } from "../middleware/authMiddleware";
import { Op } from "sequelize";
import { TransactionFactory } from "../models/TransactionFactory";

const router = express.Router();

// Route: POST /api/expense/
router.post(
  "/",
  isAuthenticated as any,
  async (req: Request, res: Response) => {
    try {
      const authReq = req as AuthRequest;
      const userEmail = authReq.user?.email;
      const { amount, name, category, date } = req.body;

      if (!amount || !name || !category || !date) {
        return res.status(400).json({ error: "Missing information" });
      }

      let transactionData;

      try {
        if (category === "Subscription") {
          transactionData = TransactionFactory.createTransaction(
            "subscription",
            {
              amount,
              name,
              category,
              date,
              userEmail,
              recurrence: "monthly",
            },
          );
        } else {
          transactionData = TransactionFactory.createTransaction("expense", {
            amount,
            name,
            category,
            date,
            userEmail,
          });
        }
      } catch (factoryErr: any) {
        return res.status(400).json({ error: factoryErr.message });
      }

      const newExpense = await Expense.create({
        amount: transactionData.amount,
        name: transactionData.name,
        category: transactionData.category,
        date: date,
        userEmail: userEmail,
      });

      return res.status(201).json({ expense: newExpense });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: "Failed to create expense" });
    }
  },
);

// Route: GET /api/expense?start=...&end=...
router.get("/", isAuthenticated as any, async (req: Request, res: Response) => {
  try {
    const authReq = req as AuthRequest;
    const userEmail = authReq.user?.email;
    const { start, end } = req.query;

    const whereClause: any = {
      userEmail,
    };

    if (start && end) {
      whereClause.date = {
        [Op.between]: [new Date(start as string), new Date(end as string)],
      };
    } else if (start) {
      whereClause.date = {
        [Op.gte]: new Date(start as string),
      };
    } else if (end) {
      whereClause.date = {
        [Op.lte]: new Date(end as string),
      };
    }

    const { count, rows } = await Expense.findAndCountAll({
      where: whereClause,
      order: [["date", "DESC"]],
    });

    return res.status(200).json({
      expenses: rows,
      total: count,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Failed to fetch expenses" });
  }
});

// Route: PUT /api/expense/:id
router.put(
  "/:id",
  isAuthenticated as any,
  async (req: Request, res: Response) => {
    try {
      const authReq = req as AuthRequest;
      const userEmail = authReq.user?.email;
      const { id } = req.params;
      const { amount, name, category, date } = req.body;

      if (!id) {
        return res.status(400).json({ error: "Missing expense ID" });
      }

      const expense = await Expense.findOne({
        where: { id, userEmail },
      });

      if (!expense) {
        return res
          .status(404)
          .json({ error: "Expense not found or unauthorized to edit" });
      }

      await expense.update({ amount, name, category, date });

      return res.status(200).json({ expense });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: "Failed to update expense" });
    }
  },
);

// Route: DELETE /api/expense/:id
router.delete(
  "/:id",
  isAuthenticated as any,
  async (req: Request, res: Response) => {
    try {
      const authReq = req as AuthRequest;
      const userEmail = authReq.user?.email;
      const { id } = req.params;

      if (!id) {
        return res.status(400).json({ error: "Missing information" });
      }

      const deletedCount = await Expense.destroy({
        where: { id, userEmail },
        individualHooks: true,
      });

      if (!deletedCount) return res.status(404).json({ error: "Not found" });

      return res.status(200).json({ success: true });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: "Failed to delete expense" });
    }
  },
);

// Route: GET /api/expense/subscriptions
router.get(
  "/subscriptions",
  isAuthenticated as any,
  async (req: Request, res: Response) => {
    try {
      const authReq = req as AuthRequest;
      const userEmail = authReq.user?.email;
      const page = Number(req.query.page) || 1;
      const pageSize = Number(req.query.pageSize) || 10;
      const offset = (page - 1) * pageSize;
      const totalMonthly = await Expense.sum("amount", {
        where: { userEmail, category: "Subscription" },
      });
      if (!page && !pageSize) {
        return res
          .status(400)
          .json({ error: "page number or size is missing" });
      }

      const { count, rows } = await Expense.findAndCountAll({
        where: { userEmail, category: "Subscription" },
        order: [["date", "DESC"]],
        limit: pageSize,
        offset,
      });
      const hasMore = offset + rows.length < count;

      return res.status(200).json({
        subs: rows,
        total: count,
        page,
        pageSize,
        hasMore,
        totalMonthly,
      });
    } catch (error) {
      console.error(error);
      return res
        .status(500)
        .json({ error: "Failed to fetch subscription expenses" });
    }
  },
);

export default router;
