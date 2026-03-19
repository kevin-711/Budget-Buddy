import express, { Request, Response } from "express";
import { Budget } from "../models/Budgets";
import { Expense } from "../models/Expenses";
import { isAuthenticated, AuthRequest } from "../middleware/authMiddleware";

const router = express.Router();

// Route: POST /api/budget
router.post(
  "/",
  isAuthenticated as any,
  async (req: Request, res: Response) => {
    try {
      const authReq = req as AuthRequest;
      const userEmail = authReq.user?.email;
      `1`;
      const { category, budget } = req.body;

      if (!category || !budget) {
        return res.status(400).json({ error: "Missing information" });
      }

      const existingBudget = await Budget.findOne({
        where: { userEmail, category },
      });
      if (existingBudget) {
        return res.status(400).json({
          error:
            "A budget for this category already exists. Please update it instead.",
        });
      }

      const budgetLimit = parseFloat(budget.toString());

      const historicalSpent = await Expense.sum("amount", {
        where: {
          userEmail,
          category,
        },
      });

      const spent = historicalSpent
        ? parseFloat(historicalSpent.toString())
        : 0;
      const exceeded = spent > budgetLimit;

      const newBudget = await Budget.create({
        userEmail,
        category,
        budget,
        spent,
        exceeded,
      });

      return res.status(201).json({ budget: newBudget });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: "Failed to create budget" });
    }
  },
);

// Route: GET /api/budget
router.get("/", isAuthenticated as any, async (req: Request, res: Response) => {
  try {
    const authReq = req as AuthRequest;
    const userEmail = authReq.user?.email;
    const whereClause: any = {
      userEmail,
    };

    const { count, rows } = await Budget.findAndCountAll({
      where: whereClause,
      order: [["category", "DESC"]],
    });

    return res.status(200).json({
      budgets: rows,
      total: count,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Failed to fetch expenses" });
  }
});

// TODO: Is this just dead code?
// // Route: GET /api/budget
// router.get(
//   "/",
//   isAuthenticated,
//   async function (req: AuthRequest, res: Response) {
//     try {
//       const userEmail = req.user?.email;
//       const { category, budget } = req.body;

//       if (!category || !budget) {
//         return res.status(400).json({ error: "Missing information" });
//       }
//       const targetBudget = await Budget.findOne({
//         where: { userEmail, category },
//       });

//       if (!targetBudget) {
//         return res
//           .status(404)
//           .json({ error: "Budget not found for this category." });
//       }
//       const currentSpent = parseFloat(targetBudget.spent.toString());
//       const newBudgetLimit = parseFloat(budget.toString());
//       const isExceeded = currentSpent > newBudgetLimit;

//       await targetBudget.update({
//         budget: newBudgetLimit,
//         exceeded: isExceeded,
//       });
//       return res.status(200).json({
//         message: "Budget updated successfully",
//         budget: targetBudget,
//       });
//     } catch (error: any) {
//       console.error("Error updating budget:", error);
//       return res.status(500).json({
//         error: "An unexpected error occurred while updating the budget.",
//       });
//     }
//   },
// );

// Route: PATCH /api/budget
router.patch(
  "/",
  isAuthenticated as any,
  async (req: Request, res: Response) => {
    try {
      const authReq = req as AuthRequest;
      const userEmail = authReq.user?.email;
      const { category, budget } = req.body;

      if (!category || budget === undefined) {
        return res.status(400).json({ error: "Missing information" });
      }

      const targetBudget = await Budget.findOne({
        where: { userEmail, category },
      });
      if (!targetBudget) {
        return res
          .status(404)
          .json({ error: "Budget not found for this category." });
      }

      const newBudgetLimit = parseFloat(budget.toString());
      if (Number.isNaN(newBudgetLimit) || newBudgetLimit < 0) {
        return res.status(400).json({ error: "Invalid budget amount." });
      }

      const currentSpent = parseFloat(targetBudget.spent.toString());
      const isExceeded = currentSpent > newBudgetLimit;

      await targetBudget.update({
        budget: newBudgetLimit,
        exceeded: isExceeded,
      });

      return res.status(200).json({
        message: "Budget updated successfully",
        budget: targetBudget,
      });
    } catch (error: any) {
      console.error("Error updating budget:", error);
      return res.status(500).json({
        error: "An unexpected error occurred while updating the budget.",
      });
    }
  },
);

// Route: DELETE /api/budget
router.delete(
  "/",
  isAuthenticated as any,
  async (req: Request, res: Response) => {
    try {
      const authReq = req as AuthRequest;
      const userEmail = authReq.user?.email;
      const { category } = req.body;

      if (!category) {
        return res.status(400).json({ error: "Missing category" });
      }

      const targetBudget = await Budget.findOne({
        where: { userEmail, category },
      });
      if (!targetBudget) {
        return res
          .status(404)
          .json({ error: "Budget not found for this category." });
      }

      await targetBudget.destroy();

      return res.status(200).json({ message: "Budget deleted successfully" });
    } catch (error) {
      console.error("Error deleting budget:", error);
      return res.status(500).json({ error: "Failed to delete budget" });
    }
  },
);

export default router;
