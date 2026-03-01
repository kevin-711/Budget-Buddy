"use client";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";

import dayjs from "dayjs";

import {
  Plus,
  CreditCard,
  PieChart,
  DollarSign,
  TrendingUp,
} from "lucide-react";

import { getSubscriptions, getExpenses } from "../../../api/api";
import { Expense } from "../../types/types";
import DataInsights from "./dataInsights/DataInsights";

export default function Dashboard() {
  const router = useRouter();
  const [subs, setSubs] = useState<Expense[]>([]);

  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [subscriptionTotal, setSubscriptionTotal] = useState(0);

  const handleSelect = (path: string) => {
    router.push(path);
  };

  const totalTransactions = expenses.length;
  const totalSpent = expenses.reduce((sum, e) => sum + Number(e.amount), 0);

  const totalBudget = 1300; // Temporary static budget
  const budgetRemaining = totalBudget - totalSpent;

  const percentUsed = totalSpent / totalBudget;

  // Budget colours
  let budgetColor = "text-green-600";
  if (percentUsed >= 0.9) {
    budgetColor = "text-red-600";
  } else if (percentUsed >= 0.6) {
    budgetColor = "text-orange-500";
  }

  useEffect(() => {
    (async () => {
      const res = await getSubscriptions();
      if (res?.subs) {
        setSubs(res.subs);

        const total = res.subs.reduce(
          (sum: number, sub: Expense) => sum + Number(sub.amount),
          0,
        );
        setSubscriptionTotal(total);
      }
    })();
  }, []);

  useEffect(() => {
    (async () => {
      const endDate = dayjs();
      const startDate = dayjs().subtract(1, "month");

      const res = await getExpenses(startDate, endDate);

      if (res?.expenses) {
        setExpenses(res.expenses);
      }
    })();
  }, []);

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <div className="bg-white border-4 border-gray-800 p-6">
            <h2 className="text-lg text-gray-800 mb-4">
              Monthly Spending Summary
            </h2>
            <div className="grid grid-cols-3 gap-4">
              <div className="border-2 border-gray-400 p-4">
                <div className="flex items-center gap-2 mb-2">
                  <DollarSign className="w-5 h-5 text-gray-500" />
                  <span className="text-sm text-gray-500">Total Spent</span>
                </div>
                <div className="text-2xl text-gray-800">
                  ${totalSpent.toFixed(2)}
                </div>
              </div>

              <div className="border-2 border-gray-400 p-4">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="w-5 h-5 text-gray-500" />
                  <span className="text-sm text-gray-500">
                    Budget Remaining
                  </span>
                </div>
                <div className={`text-2xl ${budgetColor}`}>
                  ${budgetRemaining.toFixed(2)}
                </div>
              </div>

              <div className="border-2 border-gray-400 p-4">
                <div className="flex items-center gap-2 mb-2">
                  <PieChart className="w-5 h-5 text-gray-500" />
                  <span className="text-sm text-gray-500">Transactions</span>
                </div>
                <div className="text-2xl text-gray-800">
                  {totalTransactions}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <DataInsights />

          <div className="bg-white border-4 border-gray-800 p-6">
            <h2 className="text-lg text-gray-800 mb-4">Active Subscriptions</h2>
            <div className="space-y-3">
              {subs.map((s) => (
                <div
                  key={s.id}
                  className="border-2 border-gray-400 p-4 flex justify-between items-center"
                >
                  <div>
                    <div className="text-gray-800">{s.name}</div>
                    <div className="text-sm text-gray-500">Monthly</div>
                  </div>
                  <div className="text-gray-800">
                    ${Number(s.amount).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t-2 border-gray-300 flex justify-between">
              <span className="text-gray-800">Total Monthly</span>
              <span className="text-xl text-gray-800">
                ${subscriptionTotal.toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex gap-4 justify-center">
          <button
            onClick={() => handleSelect("/expenses")}
            className="flex items-center gap-2 border-4 border-gray-800 bg-gray-800 text-white px-8 py-4 hover:bg-gray-700 transition-colors"
          >
            <Plus className="w-5 h-5" />
            ADD EXPENSE
          </button>
          <button
            onClick={() => handleSelect("/subscription")}
            className="flex items-center gap-2 border-4 border-gray-800 bg-white text-gray-800 px-8 py-4 hover:bg-gray-100 transition-colors"
          >
            <CreditCard className="w-5 h-5" />
            VIEW SUBSCRIPTIONS
          </button>
        </div>
      </div>
    </div>
  );
}
