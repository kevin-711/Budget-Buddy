"use client";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import {
  Plus,
  CreditCard,
  PieChart,
  DollarSign,
  TrendingUp,
} from "lucide-react";
import { signout, getSubscriptions } from "../../../api/api";
import { Expense, Category } from "../../types/types";
import DataInsights from "./dataInsights/DataInsights";

// TEMPORARY MOCKED DATA, REPLACE WITH BACKEND FETCH/PROP LATER ON
const MOCK_EXPENSE_DATA: Expense[] = [
  {
    id: 1,
    name: "Big Mac Meal",
    amount: 25.5,
    vendor: "McDonalds",
    category: "Food & Dining",
    date: "2026-02-02",
    userEmail: "test@example.com",
  },
  {
    id: 2,
    name: "Groceries",
    amount: 120,
    vendor: "Walmart",
    category: "Food & Dining",
    date: "2026-02-05",
    userEmail: "test@example.com",
  },
  {
    id: 3,
    name: "Gas Fill",
    amount: 60,
    vendor: "Shell",
    category: "Transportation",
    date: "2026-02-03",
    userEmail: "test@example.com",
  },
  {
    id: 4,
    name: "Movie Ticket",
    amount: 18,
    vendor: "Cineplex",
    category: "Entertainment",
    date: "2026-02-01",
    userEmail: "test@example.com",
  },
];
export default function Dashboard() {
  const router = useRouter();
  const [subs, setSubs] = useState<Expense[]>([]);
  const [total, setTotal] = useState(0);

  const handleSelect = (path: string) => {
    router.push(path);
  };

  const handleLogout = async function () {
    await signout();
    handleSelect("/");
  };

  const totalTransactions = MOCK_EXPENSE_DATA.length;
  const totalSpent = MOCK_EXPENSE_DATA.reduce(
    (sum, e) => sum + Number(e.amount),
    0,
  );
  const totalBudget = 1300; // Temporary static budget
  const budgetRemaining = totalBudget - totalSpent;

  const groupedExpenses: Category[] = Object.values(
    MOCK_EXPENSE_DATA.reduce<Record<string, Category>>((acc, expense) => {
      if (!acc[expense.category]) {
        acc[expense.category] = {
          category: expense.category,
          limit: 0,
          expenses: [],
        };
      }

      acc[expense.category].expenses.push({
        name: expense.name,
        cost: expense.amount,
        date: expense.date,
      });

      return acc;
    }, {}),
  );

  useEffect(function () {
    (async () => {
      const e = await getSubscriptions();
      if (e) {
        setSubs(e.subs);
        for (const sub of e.subs) {
          setTotal((prevTotal) => prevTotal + sub.amount);
        }
        setTotal((prevTotal) => prevTotal + 80.47);
      }
    })();
  }, []);

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Monthly Spending Summary */}
        <div className="mb-8">
          <div className="bg-white border-4 border-gray-800 p-6">
            <h2 className="text-lg text-gray-800 mb-4">
              Monthly Spending Summary
            </h2>
            <div className="grid grid-cols-3 gap-4">
              {/* Total Spent */}
              <div className="border-2 border-gray-400 p-4">
                <div className="flex items-center gap-2 mb-2">
                  <DollarSign className="w-5 h-5 text-gray-500" />
                  <span className="text-sm text-gray-500">Total Spent</span>
                </div>
                <div className="text-2xl text-gray-800">
                  ${totalSpent.toFixed(2)}
                </div>
              </div>

              {/* Budget Remaining */}
              <div className="border-2 border-gray-400 p-4">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="w-5 h-5 text-gray-500" />
                  <span className="text-sm text-gray-500">
                    Budget Remaining
                  </span>
                </div>
                <div className="text-2xl text-gray-800">
                  ${budgetRemaining.toFixed(2)}
                </div>
              </div>

              {/* This Month */}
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
          {/* Spending by Category */}
          <DataInsights data={MOCK_EXPENSE_DATA} />
          {/* Active Subscriptions */}
          <div className="bg-white border-4 border-gray-800 p-6">
            <h2 className="text-lg text-gray-800 mb-4">Active Subscriptions</h2>
            <div className="space-y-3">
              {/* Subscription Item 1 */}
              <div className="border-2 border-gray-400 p-4 flex justify-between items-center">
                <div>
                  <div className="text-gray-800">Spotify Premium</div>
                  <div className="text-sm text-gray-500">Monthly</div>
                </div>
                <div className="text-gray-800">$9.99</div>
              </div>

              {/* Subscription Item 2 */}
              <div className="border-2 border-gray-400 p-4 flex justify-between items-center">
                <div>
                  <div className="text-gray-800">Netflix</div>
                  <div className="text-sm text-gray-500">Monthly</div>
                </div>
                <div className="text-gray-800">$15.49</div>
              </div>

              {/* Subscription Item 3 */}
              <div className="border-2 border-gray-400 p-4 flex justify-between items-center">
                <div>
                  <div className="text-gray-800">Adobe Creative Cloud</div>
                  <div className="text-sm text-gray-500">Monthly</div>
                </div>
                <div className="text-gray-800">$54.99</div>
              </div>
              {subs.map((s) => (
                <div className="border-2 border-gray-400 p-4 flex justify-between items-center">
                  <div>
                    <div className="text-gray-800">{s.name}</div>
                    <div className="text-sm text-gray-500">Monthly</div>
                  </div>
                  <div className="text-gray-800">${s.amount.toFixed(2)}</div>
                </div>
              ))}
            </div>
            {/* Total Subscriptions */}
            <div className="mt-4 pt-4 border-t-2 border-gray-300 flex justify-between">
              <span className="text-gray-800">Total Monthly</span>
              <span className="text-xl text-gray-800">${total.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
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
