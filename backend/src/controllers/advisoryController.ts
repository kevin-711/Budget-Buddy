import { Response } from "express";
import { AuthRequest } from "../middleware/authMiddleware";
import { Expense } from "../models/Expenses";
import { Income } from "../models/Income";
import { Budget } from "../models/Budgets";
import { Op } from "sequelize";

export const getDebtAdvisory = async (req: AuthRequest, res: Response) => {
  try {
    const userEmail = req.user?.email;
    if (!userEmail) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const tuitionExpenses = await Expense.findAll({
      where: { userEmail, category: "Tuition" },
    });
    const totalTuition = tuitionExpenses.reduce((sum, exp) => sum + Number(exp.amount), 0);

    const osapFunds = await Income.findAll({
      where: {
        userEmail,
        name: {
          [Op.like]: "[OSAP-%",
        },
      },
    });

    let totalLoan = 0;
    let totalGrant = 0;

    osapFunds.forEach((fund) => {
      const fundName = fund.get('name') as string || ""; 
      const amount = Number(fund.get('amount') || 0);

      if (fundName.startsWith("[OSAP-Loan]")) {
        totalLoan += amount;
      } else if (fundName.startsWith("[OSAP-Grant]")) {
        totalGrant += amount;
      }
    });

    const tuitionBudgetRecord = await Budget.findOne({
      where: { userEmail, category: "Tuition" }
    });
    const tuitionBudget = tuitionBudgetRecord ? Number(tuitionBudgetRecord.get('budget')) : 0;

    const totalAvailableFunds = tuitionBudget + totalLoan + totalGrant;
    const fundingDelta = totalTuition - totalAvailableFunds;
    
    const interestRate = 0.07;
    const monthlyRate = interestRate / 12;
    const standardMonths = 114;

    let standardMonthlyPayment = 0;
    if (totalLoan > 0) {
      standardMonthlyPayment =
        (totalLoan * monthlyRate * Math.pow(1 + monthlyRate, standardMonths)) /
        (Math.pow(1 + monthlyRate, standardMonths) - 1);
    }

    const aggressiveMonthlyPayment = standardMonthlyPayment * 1.2;
    const aggressiveMonths = totalLoan > 0 
        ? Math.ceil(-Math.log(1 - (totalLoan * monthlyRate) / aggressiveMonthlyPayment) / Math.log(1 + monthlyRate))
        : 0;

    res.status(200).json({
      success: true,
      data: {
        totalTuition,
        tuitionBudget, 
        totalLoan,
        totalGrant,
        fundingDelta, 
        scenarios: {
          standard: {
            monthlyPayment: standardMonthlyPayment,
            months: standardMonths,
            totalInterest: (standardMonthlyPayment * standardMonths) - totalLoan,
          },
          aggressive: {
            monthlyPayment: aggressiveMonthlyPayment,
            months: aggressiveMonths,
            totalInterest: (aggressiveMonthlyPayment * aggressiveMonths) - totalLoan,
          }
        }
      },
    });
  } catch (error) {
    console.error("Advisory Engine Error:", error);
    res.status(500).json({ error: "Failed to generate advisory data." });
  }
};