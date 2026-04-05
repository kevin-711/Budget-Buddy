import express, { Request, Response } from "express";
import { Expense } from "../models/Expenses";
import { isAuthenticated, AuthRequest } from "../middleware/authMiddleware";
import { Op } from "sequelize";
import { TransactionFactory } from "../models/TransactionFactory";

const router = express.Router();

// Route: POST /api/expense/
router.post("/", isAuthenticated as any, async (req: Request, res: Response) => {
  try {
    const authReq = req as AuthRequest;
    const userEmail = authReq.user?.email;
    const { amount, name, category, date, isPaid } = req.body;

    if (!amount || !name || !category || !date) {
      return res.status(400).json({ error: "Missing information" });
    }

    let finalIsPaid = isPaid;
    if (finalIsPaid === undefined) {
      finalIsPaid = category === "Tuition" ? false : true;
    }
    let transactionData;
    try {
      transactionData = TransactionFactory.createTransaction("expense", {
        amount,
        name,
        category,
        date,
        userEmail,
      });
    } catch (factoryErr: any) {
      return res.status(400).json({ error: factoryErr.message });
    }

    const newExpense = await Expense.create({
      amount: transactionData.amount,
      name: transactionData.name,
      category: transactionData.category,
      date: date,
      userEmail: userEmail,
      isPaid: finalIsPaid,
    });

    return res.status(201).json({ expense: newExpense });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Failed to create expense" });
  }
});

// Route: GET /api/expense?start=...&end=...&page=...&limit=...&filter=...
router.get("/", isAuthenticated as any, async (req: Request, res: Response) => {
  try {
    const authReq = req as AuthRequest;
    const userEmail = authReq.user?.email;
    const { start, end, filter } = req.query;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 1000;
    const offset = (page - 1) * limit;

    const whereClause: any = { userEmail };

    if (start && end) {
      whereClause.date = { [Op.between]: [new Date(start as string), new Date(end as string)] };
    } else if (start) {
      whereClause.date = { [Op.gte]: new Date(start as string) };
    } else if (end) {
      whereClause.date = { [Op.lte]: new Date(end as string) };
    }

    if (filter && filter !== "All") {
      whereClause.category = filter;
    }

    const { count, rows } = await Expense.findAndCountAll({
      where: whereClause,
      limit,
      offset,
      order: [["date", "DESC"]],
    });

    return res.status(200).json({
      expenses: rows,
      total: count,
      totalPages: Math.ceil(count / limit),
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Failed to fetch expenses" });
  }
});

// Route: PUT /api/expense/:id
router.put("/:id", isAuthenticated as any, async (req: Request, res: Response) => {
  try {
    const authReq = req as AuthRequest;
    const userEmail = authReq.user?.email;
    const { id } = req.params;
    const { amount, name, category, date, isPaid } = req.body;

    const expense = await Expense.findOne({ where: { id, userEmail } });

    if (!expense) {
      return res.status(404).json({ error: "Expense not found or unauthorized" });
    }

    await expense.update({
      amount,
      name,
      category,
      date,
      isPaid: isPaid !== undefined ? isPaid : expense.isPaid,
    });

    return res.status(200).json({ expense });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Failed to update expense" });
  }
});

// Route: DELETE /api/expense/:id
router.delete("/:id", isAuthenticated as any, async (req: Request, res: Response) => {
  try {
    const authReq = req as AuthRequest;
    const userEmail = authReq.user?.email;
    const { id } = req.params;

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
});

// Route: GET /api/expense/anomaly
router.get("/anomaly", isAuthenticated as any, async (req: Request, res: Response) => {
  try {
    const authReq = req as AuthRequest;
    const userEmail = authReq.user?.email;

    const allExpenses = await Expense.findAll({
      where: { userEmail },
      order: [["date", "DESC"]],
    });

    const groups: Record<string, number[]> = {};
    allExpenses.forEach((ex) => {
      if (!groups[ex.category]) groups[ex.category] = [];
      groups[ex.category].push(Number(ex.amount));
    });

    let maxZScore = -1;
    let mostAbnormalExpense = null;

    for (const category in groups) {
      const amounts = groups[category];

      // Need a decent sample size for statistical significance
      if (amounts.length >= 5) {
        const n = amounts.length;
        const mean = amounts.reduce((a, b) => a + b, 0) / n;
        const variance = amounts.reduce((sum, amt) => sum + Math.pow(amt - mean, 2), 0) / n;
        const stdDev = Math.sqrt(variance);

        if (stdDev === 0) continue;

        allExpenses
          .filter((ex) => ex.category === category)
          .forEach((ex) => {
            const currentAmt = Number(ex.amount);
            const zScore = (currentAmt - mean) / stdDev;
            const percentIncrease = ((currentAmt - mean) / mean) * 100;

            if (zScore > maxZScore) {
              maxZScore = zScore;
              mostAbnormalExpense = {
                ...ex.toJSON(),
                percentIncrease: percentIncrease.toFixed(0),
                categoryAverage: mean.toFixed(2),
              };
            }
          });
      }
    }

    if (!mostAbnormalExpense || maxZScore < 2.0) {
      return res.status(200).json({
        message: "No significantly abnormal expenses detected.",
        outlier: null,
      });
    }

    return res.status(200).json({ outlier: mostAbnormalExpense });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Failed to detect abnormal spending." });
  }
});

export default router;