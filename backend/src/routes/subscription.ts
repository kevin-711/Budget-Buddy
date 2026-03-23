import express, { Request, Response } from "express";
import { Subscription } from "../models/Subscriptions";
import { Expense } from "../models/Expenses";
import { isAuthenticated, AuthRequest } from "../middleware/authMiddleware";
import sequelize from "../database";
import { Op } from "sequelize";
import { TransactionFactory } from "../models/TransactionFactory"; 

const router = express.Router();

// Route: POST /api/subscription/
router.post("/", isAuthenticated as any, async (req: Request, res: Response) => {
  try {
    const authReq = req as AuthRequest;
    const userEmail = authReq.user?.email;
    const { amount, name, date, billingCycle, nextRenewalDate } = req.body;

    if (!amount || !name || !billingCycle || !date || !nextRenewalDate) {
      return res.status(400).json({ error: "Missing information" });
    }

    const newSub = await Subscription.create({
        amount: amount,
        name: name,
        date: date,             
        userEmail: userEmail,
        billingCycle: billingCycle,
        nextRenewalDate: nextRenewalDate,
        status: "Active",
      });
      const newExpense = await Expense.create({
        amount: amount,
        name: name,
        category: "Subscription",
        date: date,             
        userEmail: userEmail,
        subId: newSub.id,
      });
    return res.status(201).json({ subscription: newSub });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Failed to create expense" });
  }
});

// Route: PUT /api/subscription/:id
router.put("/:id/", isAuthenticated as any, async (req: Request, res: Response) => {
  try {
    const authReq = req as AuthRequest;
    const userEmail = authReq.user?.email;
    const { id } = req.params;
    const { amount, name, date, billingCycle, nextRenewalDate, mode } = req.body;

    if (!amount || !name || !billingCycle || !date || !nextRenewalDate) {
      return res.status(400).json({ error: "Missing information" });
    }

    const sub = await Subscription.findOne({
      where: { id, userEmail },
    });

    if (!sub) {
      return res.status(404).json({ error: "Subscription not found or unauthorized to edit" });
    }

    const transaction = await sequelize.transaction();
    try{
      await sub.update({ amount, name, date, billingCycle, nextRenewalDate }, { transaction });

      if (mode === "all") {
        await Expense.update(
          { amount },
          { 
            where: { subId: sub.id },
            transaction 
          }
        );
      }
      await transaction.commit();

      return res.status(200).json({ sub });
    }
    catch (innerError) {
      await transaction.rollback();
      throw innerError;
    }
  } 
  catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Failed to update subscription." });
  }
});

// Route: DELETE /api/subscription/:id
router.delete("/:id/", isAuthenticated as any, async (req: Request, res: Response) => {
  try {
    const authReq = req as AuthRequest;
    const userEmail = authReq.user?.email;
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ error: "Missing information" });
    }

    const deletedCount = await Subscription.destroy({
      where: { id, userEmail },
      individualHooks: true,
    });

    if (!deletedCount) return res.status(404).json({ error: "Not found" });

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Failed to delete subscription." });
  }
});

// Route: GET /api/subscription
router.get(
  "/",
  isAuthenticated as any,
  async (req: Request, res: Response) => {
    try {
      const authReq = req as AuthRequest;
      const userEmail = authReq.user?.email;
      const page = Number(req.query.page) || 1;
      const pageSize = Number(req.query.pageSize) || 10;
      const offset = (page - 1) * pageSize;
      const totalMonthly = await Subscription.sum("amount", {
        where: { userEmail },
      });
      if (!page && !pageSize) {
        return res
          .status(400)
          .json({ error: "page number or size is missing" });
      }
      
      const { count, rows } = await Subscription.findAndCountAll({
        where: { userEmail },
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
