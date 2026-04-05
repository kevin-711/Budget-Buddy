import express, { Request, Response } from "express";
import { Income } from "../models/Income";
import { Op } from "sequelize";
import { isAuthenticated, AuthRequest } from "../middleware/authMiddleware";
const router = express.Router();

// Route: GET /api/income?start=...&end=...
router.get("/", isAuthenticated as any, async (req: Request, res: Response) => {
  try {
    const authReq = req as AuthRequest;
    const userEmail = authReq.user?.email;
    const { start, end } = req.query;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 1000;
    const offset = (page - 1) * limit;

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
    const { count, rows } = await Income.findAndCountAll({
      where: whereClause,
      limit,
      offset,
      order: [["date", "DESC"]],
    });
    const total = await Income.sum("amount", { where: whereClause });
    res.status(201).json({
      incomes: rows,
      totalIncome: total,
      countIncome: count,
      totalPages: Math.ceil(count / limit),
    });
  } catch {
    res.status(500).json({ error: "Failed to get income" });
  }
});

// Route: POST /api/income/
router.post(
  "/",
  isAuthenticated as any,
  async (req: Request, res: Response) => {
    try {
      const authReq = req as AuthRequest;
      const userEmail = authReq.user?.email;
      const { amount, name, date, isRecurring, frequency } = req.body;
      if (!amount || !name || !date || isRecurring === undefined) {
        return res.status(400).json({
          error: "Missing information",
          amount,
          name,
          date,
          isRecurring,
          frequency,
        });
      }
      const newIncome = await Income.create({
        userEmail,
        amount,
        name,
        date,
        isRecurring,
        frequency,
      });
      res.status(201).json(newIncome);
    } catch {
      res.status(500).json({ error: "Failed to add income" });
    }
  },
);

// Route: DELETE /api/income/:id
router.delete(
  "/:id/",
  isAuthenticated as any,
  async (req: Request, res: Response) => {
    try {
      const authReq = req as AuthRequest;
      const userEmail = authReq.user?.email;
      const { id } = req.params;

      if (!id) {
        return res.status(400).json({ error: "Missing information" });
      }

      const deletedCount = await Income.destroy({
        where: { id, userEmail },
        individualHooks: true,
      });

      if (!deletedCount) return res.status(404).json({ error: "Not found" });

      return res.status(200).json({ success: true });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: "Failed to delete income." });
    }
  },
);

export default router;
