import express, { Request, Response } from "express";
import { Income } from "../models/Income";
import { isAuthenticated, AuthRequest } from "../middleware/authMiddleware";
const router = express.Router();

// Route: GET /api/income
router.get("/", isAuthenticated as any, async (req: Request, res: Response) => {
  try{
    const authReq = req as AuthRequest;
    const userEmail = authReq.user?.email;
    const incomes = await Income.findAll({ where: { userEmail } });
    const total = await Income.sum('amount', { where: { userEmail } });
    res.status(201).json({ incomes, totalIncome: total });
    } catch (error) {
    res.status(500).json({ error: 'Failed to get income' });
  }
});

// Route: POST /api/income/
router.post("/", isAuthenticated as any, async (req: Request, res: Response) => {
  try {
    const authReq = req as AuthRequest;
    const userEmail = authReq.user?.email;
    const { amount, name, date, isRecurring, frequency } = req.body;
    if (!amount || !name || !date || isRecurring === undefined) {
      return res.status(400).json({ error: "Missing information", amount, name, date, isRecurring, frequency });
    }
    const newIncome = await Income.create({ userEmail, amount, name, date, isRecurring, frequency });
    res.status(201).json(newIncome);
  } catch (error) {
    res.status(500).json({ error: 'Failed to add income' });
  }
});

// Route: DELETE /api/income/:id
router.delete("/:id/", isAuthenticated as any, async (req: Request, res: Response) => {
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
});

export default router;