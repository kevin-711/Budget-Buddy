"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

export default function AddExpense() {
  const router = useRouter();

  const handleSelect = (path: string) => {
    router.push(path);
  };

  const handleSave = () => {
    handleSelect("/dashboard");
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Screen Label */}
      <div className="bg-gray-800 text-white px-6 py-3 text-sm">
        SCREEN: ADD EXPENSE
      </div>

      {/* Navigation Bar */}
      <div className="bg-white border-b-4 border-gray-800">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => handleSelect("/dashboard")}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-800"
            >
              <ArrowLeft className="w-5 h-5" />
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-2xl mx-auto px-6 py-8">
        <div className="bg-white border-4 border-gray-800 p-8">
          <h1 className="text-2xl text-gray-800 mb-8">Add New Expense</h1>

          <div className="space-y-6">
            {/* Amount Field */}
            <div>
              <div className="text-sm text-gray-600 mb-2">Amount ($)</div>
              <div className="border-2 border-gray-400 p-4 bg-gray-50">
                <span className="text-gray-400">0.00</span>
              </div>
            </div>

            {/* Category Dropdown */}
            <div>
              <div className="text-sm text-gray-600 mb-2">Category</div>
              <div className="border-2 border-gray-400 p-4 bg-gray-50 flex justify-between items-center">
                <span className="text-gray-400">Select category...</span>
                <span className="text-gray-400">▼</span>
              </div>
              <div className="mt-2 text-xs text-gray-500 pl-4">
                (Options: Food & Dining, Transportation, Entertainment,
                Shopping, Bills & Utilities, Healthcare, Education, Other)
              </div>
            </div>

            {/* Date Field */}
            <div>
              <div className="text-sm text-gray-600 mb-2">Date</div>
              <div className="border-2 border-gray-400 p-4 bg-gray-50 flex justify-between items-center">
                <span className="text-gray-400">MM/DD/YYYY</span>
                <span className="text-gray-400">📅</span>
              </div>
            </div>

            {/* Notes Field */}
            <div>
              <div className="text-sm text-gray-600 mb-2">Notes (Optional)</div>
              <div className="border-2 border-gray-400 p-4 bg-gray-50 min-h-24">
                <span className="text-gray-400">
                  Add description or notes...
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 pt-4">
              <button
                onClick={handleSave}
                className="flex-1 border-4 border-gray-800 bg-gray-800 text-white py-4 hover:bg-gray-700 transition-colors"
              >
                SAVE EXPENSE
              </button>

              <button
                onClick={() => handleSelect("/dashboard")}
                className="flex-1 border-4 border-gray-800 bg-white text-gray-800 py-4 hover:bg-gray-100 transition-colors"
              >
                CANCEL
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
