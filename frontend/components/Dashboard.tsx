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
import SpendingByCategory from "./Data/SpendingByCategory";
import { signout, getSubscriptions } from '../api/api';

interface ExpenseProps {
  _id: string;
  name: string;
  amount: number;
  category: string;
  date: string;
}

// TEMPORARY MOCKED DATA, REPLACE WITH BACKEND FETCH/PROP LATER ON
const MOCK_EXPENSE_DATA = [
  {
    category: "Food & Dining",
    limit: 600,
    expenses: [
      { name: "McDonalds", cost: 25.5, date: "Feb 2" },
      { name: "Groceries", cost: 120, date: "Feb 5" },
      { name: "Starbucks", cost: 15, date: "Feb 8" },
    ],
  },
  {
    category: "Transportation",
    limit: 400,
    expenses: [
      { name: "Gas", cost: 60, date: "Feb 3" },
      { name: "Uber", cost: 32.5, date: "Feb 7" },
    ],
  },
  {
    category: "Entertainment",
    limit: 300,
    expenses: [
      { name: "Movie", cost: 18, date: "Feb 1" },
      { name: "Video Game", cost: 120, date: "Feb 10" },
    ],
  },
];

export default function Dashboard() {
  const router = useRouter();
  const [subs, setSubs] = useState<ExpenseProps[]>([]);
  const [total, setTotal] = useState(0);

  const handleSelect = (path: string) => {
    router.push(path);
  };

  const handleLogout = async function () {
    await signout();
    handleSelect("/");
  }

  const allExpenses = MOCK_EXPENSE_DATA.flatMap((c) => c.expenses);
  const totalTransactions = allExpenses.length;
  const totalSpent = allExpenses.reduce((sum, e) => sum + e.cost, 0);
  const totalBudget = MOCK_EXPENSE_DATA.reduce(
    (sum, c) => sum + (c.limit ?? 0),
    0,
  );
  const budgetRemaining = totalBudget - totalSpent;

  useEffect(function () {
    (async () => {
      const e = await getSubscriptions();
      if (e){
        setSubs(e.subs);
        for (const sub of e.subs) {
          setTotal(prevTotal => prevTotal + sub.amount);
        }
        setTotal(prevTotal => prevTotal + 80.47);
      }
    })();
  }, []);

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Screen Label */}
      <div className="bg-gray-800 text-white px-6 py-3 text-sm">
        SCREEN: DASHBOARD
      </div>

      {/* Navigation Bar */}
      <div className="bg-white border-b-4 border-gray-800">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="text-xl text-gray-800">Finance Tracker</div>

            <div className="flex gap-4">
              <button
                onClick={() => handleSelect("/dashboard")}
                className="px-4 py-2 bg-gray-800 text-white"
              >
                Dashboard
              </button>

              <button
                onClick={() => handleSelect("/subscription")}
                className="px-4 py-2 border-2 border-gray-400 text-gray-600 hover:border-gray-800"
              >
                Subscriptions
              </button>

              <button
                onClick={() => handleSelect("/budget")}
                className="px-4 py-2 border-2 border-gray-400 text-gray-600 hover:border-gray-800"
              >
                Budget
              </button>
              <button
                onClick={() => handleSelect("/expenses")}
                className="px-4 py-2 border-2 border-gray-400 text-gray-600 hover:border-gray-800"
              >
                Expenses
              </button>
              <button
                onClick={() => handleSelect("/userType")}
                className="px-4 py-2 border-2 border-gray-400 text-gray-600 hover:border-gray-800"
              >
                Change Profile
              </button>
              <button
                onClick={() => handleLogout()}
                className="px-4 py-2 border-2 border-gray-400 text-gray-600 hover:border-gray-800"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>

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
          <SpendingByCategory data={MOCK_EXPENSE_DATA} />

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
                <div key={s._id || s.id} className="border-2 border-gray-400 p-4 flex justify-between items-center">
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
