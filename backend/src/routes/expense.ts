import express, { Request, Response } from "express";
import { Expense } from "../models/Expenses";
import { isAuthenticated } from "../middleware/authMiddleware";
import { Op } from "sequelize";

const router = express.Router();

// Route: POST /api/expense/
router.post("/", isAuthenticated, async (req: Request, res: Response) => {
  try {
    const userEmail = req.session.username!;
    const { amount, name, category, date } = req.body;

    if (!amount || !name || !category || !date) {
      return res.status(400).json({ error: "Missing information" });
    }

    const newExpense = await Expense.create({
      amount,
      name,
      category,
      date,
      userEmail,
    });

    return res.status(201).json({ expense: newExpense });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Failed to create expense" });
  }
});

// Route: GET /api/expense?start=...&end=...
router.get("/", isAuthenticated, async (req: Request, res: Response) => {
  try {
    const userEmail = req.session.username!;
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

// Route: GET /api/expense/subscriptions
router.get(
  "/subscriptions",
  isAuthenticated,
  async (req: Request, res: Response) => {
    try {
      const userEmail = req.session.username!;
      const { count, rows } = await Expense.findAndCountAll({
        where: { userEmail, category: "Subscription" },
        order: [["date", "DESC"]],
      });

      return res.status(200).json({ subs: rows, total: count });
    } catch (error) {
      console.error(error);
      return res
        .status(500)
        .json({ error: "Failed to fetch subscription expenses" });
    }
  },
);

// Route: DELETE /api/expense/:id
router.delete("/:id", isAuthenticated, async (req: Request, res: Response) => {
  try {
    const userEmail = req.session.username!;
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ error: "Missing information" });
    }

    const deletedCount = await Expense.destroy({
      where: { id, userEmail }, individualHooks: true
    });

    if (!deletedCount) return res.status(404).json({ error: "Not found" });

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Failed to delete expense" });
  }
});

export default router;
