"use client";

import { useRouter } from "next/navigation";
import { AlertTriangle } from "lucide-react";

export default function Budget() {
  const router = useRouter();

  const handleSelect = (path: string) => {
    router.push(path);
  };

  const budgets = [
    { category: "Food & Dining", budget: 400, spent: 420, exceeded: true },
    { category: "Transportation", budget: 300, spent: 280.5, exceeded: false },
    { category: "Entertainment", budget: 200, spent: 185.3, exceeded: false },
    { category: "Shopping", budget: 250, spent: 195.0, exceeded: false },
    {
      category: "Bills & Utilities",
      budget: 500,
      spent: 450.0,
      exceeded: false,
    },
    { category: "Healthcare", budget: 150, spent: 75.0, exceeded: false },
  ];

  const totalBudget = budgets.reduce((sum, item) => sum + item.budget, 0);
  const totalSpent = budgets.reduce((sum, item) => sum + item.spent, 0);

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Screen Label */}
      <div className="bg-gray-800 text-white px-6 py-3 text-sm">
        SCREEN: BUDGET OVERVIEW
      </div>

      {/* Navigation Bar */}
      <div className="bg-white border-b-4 border-gray-800">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="text-xl text-gray-800">Finance Tracker</div>
            <div className="flex gap-4">
              <button
                onClick={() => handleSelect("/dashboard")}
                className="px-4 py-2 border-2 border-gray-400 text-gray-600 hover:border-gray-800"
              >
                Dashboard
              </button>
              <button
                onClick={() => handleSelect("/subscriptions")}
                className="px-4 py-2 border-2 border-gray-400 text-gray-600 hover:border-gray-800"
              >
                Subscriptions
              </button>
              <button
                onClick={() => handleSelect("/budget")}
                className="px-4 py-2 bg-gray-800 text-white"
              >
                Budget
              </button>
              <button
                onClick={() => handleSelect("/user-type")}
                className="px-4 py-2 border-2 border-gray-400 text-gray-600 hover:border-gray-800"
              >
                Change Profile
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="bg-white border-4 border-gray-800 p-8">
          <h1 className="text-2xl text-gray-800 mb-8">Budget Overview</h1>

          {/* Budget Exceeded Alert */}
          <div className="border-4 border-gray-800 bg-gray-800 text-white p-6 mb-8 flex items-start gap-4">
            <AlertTriangle className="w-6 h-6 flex-shrink-0 mt-1" />
            <div>
              <div className="text-lg mb-2">⚠️ BUDGET ALERT</div>
              <div className="text-sm">
                You've exceeded your budget in 1 category this month. Review
                your Food & Dining expenses.
              </div>
            </div>
          </div>

          {/* Overall Summary */}
          <div className="border-2 border-gray-400 p-6 mb-8 bg-gray-50">
            <div className="grid grid-cols-3 gap-6">
              <div>
                <div className="text-sm text-gray-500 mb-1">Total Budget</div>
                <div className="text-2xl text-gray-800">
                  ${totalBudget.toFixed(2)}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-500 mb-1">Total Spent</div>
                <div className="text-2xl text-gray-800">
                  ${totalSpent.toFixed(2)}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-500 mb-1">Remaining</div>
                <div className="text-2xl text-gray-800">
                  ${(totalBudget - totalSpent).toFixed(2)}
                </div>
              </div>
            </div>
          </div>

          {/* Category Budgets */}
          <div className="space-y-6">
            {budgets.map((item, index) => {
              const percentage = (item.spent / item.budget) * 100;
              const remaining = item.budget - item.spent;

              return (
                <div
                  key={index}
                  className={`border-2 ${
                    item.exceeded
                      ? "border-gray-800 bg-gray-50"
                      : "border-gray-400"
                  } p-6`}
                >
                  {/* Category Header */}
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <div className="text-lg text-gray-800 mb-1">
                        {item.category}
                      </div>
                      <div className="text-sm text-gray-500">
                        ${item.spent.toFixed(2)} of ${item.budget.toFixed(2)}
                      </div>
                    </div>
                    <div className="text-right">
                      {item.exceeded ? (
                        <div className="flex items-center gap-2 text-gray-800">
                          <AlertTriangle className="w-5 h-5" />
                          <span>EXCEEDED</span>
                        </div>
                      ) : (
                        <div className="text-gray-600">
                          ${remaining.toFixed(2)} left
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="space-y-2">
                    <div className="border-2 border-gray-400 h-8 bg-white overflow-hidden">
                      <div
                        className={`h-full ${
                          item.exceeded ? "bg-gray-800" : "bg-gray-400"
                        } flex items-center justify-center text-xs text-white`}
                        style={{ width: `${Math.min(percentage, 100)}%` }}
                      >
                        {percentage >= 20 && `${percentage.toFixed(0)}%`}
                      </div>
                    </div>
                    {percentage < 20 && (
                      <div className="text-xs text-gray-500 text-right">
                        {percentage.toFixed(0)}%
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 justify-center mt-8">
            <button className="border-4 border-gray-800 bg-gray-800 text-white px-8 py-4 hover:bg-gray-700">
              EDIT BUDGETS
            </button>
            <button
              onClick={() => handleSelect("/add-expense")}
              className="border-4 border-gray-800 bg-white text-gray-800 px-8 py-4 hover:bg-gray-100"
            >
              ADD EXPENSE
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
