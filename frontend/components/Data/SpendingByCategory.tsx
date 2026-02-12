"use client";
import { useState } from "react";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import { Pie } from "react-chartjs-2";

ChartJS.register(ArcElement, Tooltip, Legend);

// Define data types for mocked input
// TODO: Modify/adapt when real data is incorperated
type Expense = {
  name: string;
  cost: number;
  date: string;
};

type Category = {
  category: string;
  limit: number | null;
  expenses: Expense[];
};

type SpendingByCategoryProps = {
  data: Category[];
};

const options = {
  plugins: {
    legend: {
      display: false,
    },
  },
};

// Keep chart colours consistant
const colorMap: Record<string, string> = {
  "Food & Dining": "#384455",
  Transportation: "#4B5563",
  Entertainment: "#6B7280",
  Utilities: "#9CA3AF",
  Rent: "#D1D5DB",
};

export default function SpendingByCategory({ data }: SpendingByCategoryProps) {
  const [activeCategories, setActiveCategories] = useState<string[]>(
    data.map((c) => c.category),
  );

  const categoryTotals = data
    .map((c) => ({
      category: c.category,
      total: c.expenses.reduce((sum, e) => sum + e.cost, 0),
    }))
    .filter((c) => activeCategories.includes(c.category));

  const chartData = {
    labels: categoryTotals.map((c) => c.category),
    datasets: [
      {
        label: "Spending",
        data: categoryTotals.map((c) => c.total),
        backgroundColor: categoryTotals.map((c) => colorMap[c.category]),
        borderWidth: 1,
      },
    ],
  };

  const toggleCategory = (category: string) => {
    setActiveCategories((prev) => {
      if (prev.includes(category)) {
        return prev.filter((c) => c !== category);
      }
      return [...prev, category];
    });
  };

  return (
    <div className="bg-white border-4 border-gray-800 p-6">
      <h2 className="text-lg text-gray-800 mb-4">Spending by Category</h2>
      {/* Pie Chart */}
      <div className="aspect-square">
        <Pie data={chartData} options={options} />
      </div>
      {/* Category Legend */}
      <div className="mt-4 space-y-2">
        {data.map((c) => {
          const categoryTotal = c.expenses.reduce((sum, e) => sum + e.cost, 0);
          const isActive = activeCategories.includes(c.category);
          return (
            <div
              key={c.category}
              onClick={() => toggleCategory(c.category)}
              className={`cursor-pointer flex justify-between items-center border-l-4 pl-2 transition-opacity ${
                isActive
                  ? "border-gray-800 opacity-100"
                  : "border-gray-300 opacity-40"
              }`}
            >
              <span className="text-sm text-gray-600">{c.category}</span>
              <span className="text-sm text-gray-800">
                ${categoryTotal.toFixed(2)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
