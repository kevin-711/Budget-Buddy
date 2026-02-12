"use client";
import { useRouter } from "next/navigation";
import {
  Plus,
  CreditCard,
  PieChart,
  DollarSign,
  TrendingUp,
} from "lucide-react";

export default function Dashboard() {
  const router = useRouter();

  const handleSelect = (path: string) => {
    router.push(path);
  };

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
                <div className="text-2xl text-gray-800">$1,245.80</div>
              </div>

              {/* Budget Remaining */}
              <div className="border-2 border-gray-400 p-4">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="w-5 h-5 text-gray-500" />
                  <span className="text-sm text-gray-500">
                    Budget Remaining
                  </span>
                </div>
                <div className="text-2xl text-gray-800">$754.20</div>
              </div>

              {/* This Month */}
              <div className="border-2 border-gray-400 p-4">
                <div className="flex items-center gap-2 mb-2">
                  <PieChart className="w-5 h-5 text-gray-500" />
                  <span className="text-sm text-gray-500">Transactions</span>
                </div>
                <div className="text-2xl text-gray-800">47</div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Spending by Category */}
          <div className="bg-white border-4 border-gray-800 p-6">
            <h2 className="text-lg text-gray-800 mb-4">Spending by Category</h2>
            {/* Chart Placeholder */}
            <div className="border-2 border-gray-400 bg-gray-50 aspect-square flex flex-col items-center justify-center">
              <PieChart className="w-16 h-16 text-gray-400 mb-2" />
              <span className="text-gray-500">[PIE CHART]</span>
              <span className="text-sm text-gray-400 mt-2">
                Category Breakdown
              </span>
            </div>
            {/* Category Legend */}
            <div className="mt-4 space-y-2">
              <div className="flex justify-between items-center border-l-4 border-gray-600 pl-2">
                <span className="text-sm text-gray-600">Food & Dining</span>
                <span className="text-sm text-gray-800">$420.00</span>
              </div>
              <div className="flex justify-between items-center border-l-4 border-gray-500 pl-2">
                <span className="text-sm text-gray-600">Transportation</span>
                <span className="text-sm text-gray-800">$280.50</span>
              </div>
              <div className="flex justify-between items-center border-l-4 border-gray-400 pl-2">
                <span className="text-sm text-gray-600">Entertainment</span>
                <span className="text-sm text-gray-800">$185.30</span>
              </div>
            </div>
          </div>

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
            </div>

            {/* Total Subscriptions */}
            <div className="mt-4 pt-4 border-t-2 border-gray-300 flex justify-between">
              <span className="text-gray-800">Total Monthly</span>
              <span className="text-xl text-gray-800">$80.47</span>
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
