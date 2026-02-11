"use client";

import { useRouter } from "next/navigation";
import { Plus, X } from "lucide-react";

export default function Subscription() {
  const router = useRouter();

  const handleSelect = (path: string) => {
    router.push(path);
  };

  const subscriptions = [
    {
      name: "Spotify Premium",
      cost: 9.99,
      cycle: "Monthly",
      nextBilling: "Feb 15, 2026",
    },
    {
      name: "Netflix",
      cost: 15.49,
      cycle: "Monthly",
      nextBilling: "Feb 8, 2026",
    },
    {
      name: "Adobe Creative Cloud",
      cost: 54.99,
      cycle: "Monthly",
      nextBilling: "Feb 20, 2026",
    },
    {
      name: "Amazon Prime",
      cost: 14.99,
      cycle: "Monthly",
      nextBilling: "Feb 3, 2026",
    },
    {
      name: "Gym Membership",
      cost: 45.0,
      cycle: "Monthly",
      nextBilling: "Feb 1, 2026",
    },
    {
      name: "iCloud Storage",
      cost: 2.99,
      cycle: "Monthly",
      nextBilling: "Feb 10, 2026",
    },
  ];

  const totalMonthly = subscriptions.reduce((sum, sub) => sum + sub.cost, 0);

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Screen Label */}
      <div className="bg-gray-800 text-white px-6 py-3 text-sm">
        SCREEN: SUBSCRIPTIONS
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
                className="px-4 py-2 bg-gray-800 text-white"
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
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-2xl text-gray-800">Your Subscriptions</h1>
            <button className="flex items-center gap-2 border-2 border-gray-800 bg-gray-800 text-white px-6 py-3 hover:bg-gray-700">
              <Plus className="w-5 h-5" />
              ADD SUBSCRIPTION
            </button>
          </div>

          {/* Summary Box */}
          <div className="border-2 border-gray-400 p-6 mb-8 bg-gray-50">
            <div className="grid grid-cols-3 gap-6">
              <div>
                <div className="text-sm text-gray-500 mb-1">
                  Total Subscriptions
                </div>
                <div className="text-2xl text-gray-800">
                  {subscriptions.length}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-500 mb-1">Monthly Cost</div>
                <div className="text-2xl text-gray-800">
                  ${totalMonthly.toFixed(2)}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-500 mb-1">Annual Cost</div>
                <div className="text-2xl text-gray-800">
                  ${(totalMonthly * 12).toFixed(2)}
                </div>
              </div>
            </div>
          </div>

          {/* Subscriptions List */}
          <div className="space-y-4">
            {subscriptions.map((subscription, index) => (
              <div
                key={index}
                className="border-2 border-gray-400 p-4 flex items-center justify-between hover:border-gray-800 transition-colors"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-4">
                    <div className="border-2 border-gray-400 w-12 h-12 flex items-center justify-center bg-gray-100">
                      <span className="text-xs text-gray-400">[ICON]</span>
                    </div>
                    <div>
                      <div className="text-gray-800">{subscription.name}</div>
                      <div className="text-sm text-gray-500">
                        {subscription.cycle} • Next billing:{" "}
                        {subscription.nextBilling}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-6">
                  <div className="text-xl text-gray-800">
                    ${subscription.cost.toFixed(2)}
                  </div>
                  <button className="border-2 border-gray-400 p-2 hover:border-gray-800 hover:bg-gray-100">
                    <X className="w-5 h-5 text-gray-600" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Footer Note */}
          <div className="mt-8 text-center text-sm text-gray-500">
            Tip: Cancel unused subscriptions to save money
          </div>
        </div>
      </div>
    </div>
  );
}
