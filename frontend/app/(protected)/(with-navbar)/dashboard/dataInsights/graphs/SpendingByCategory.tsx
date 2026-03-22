"use client";
import { useState, useEffect } from "react";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import { Pie } from "react-chartjs-2";
import { Category } from "../../../../../types/types";

ChartJS.register(ArcElement, Tooltip, Legend);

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
  "Food": "#384455",
  "Transportation": "#4B5563",
  "Entertainment": "#6B7280",
  "Utilities": "#9CA3AF",
  "Rent": "#D1D5DB",
  "Tuition": "#111827",
  "Subscription": "#9CA3AF",
  "Shopping": "#E5E7EB",
  "Healthcare": "#374151",
  "Other": "#F3F4F6",
};

export default function SpendingByCategory({ data }: SpendingByCategoryProps) {
  const [activeCategories, setActiveCategories] = useState<string[]>([]);

  useEffect(() => {
    setActiveCategories(data.map((c) => c.category));
  }, [data]);

  // Data processing
  const categoryTotals = data
    .map((c) => ({
      category: c.category,
      total: c.expenses.reduce((sum, e) => sum + Number(e.cost), 0),
    }))
    .filter((c) => activeCategories.includes(c.category));

  const chartData = {
    labels: categoryTotals.map((c) => c.category),
    datasets: [
      {
        label: "Spending",
        data: categoryTotals.map((c) => c.total),
        backgroundColor: categoryTotals.map(
          (c) => colorMap[c.category] ?? "#CCCCCC",
        ),
        borderWidth: 1,
      },
    ],
  };

  const toggleCategory = (category: string) => {
    setActiveCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category],
    );
  };

  return (
    <div>
      <div className="aspect-square">
        <Pie data={chartData} options={options} />
      </div>
      <div className="mt-4 space-y-2">
        {data.map((c) => {
          const categoryTotal = c.expenses.reduce(
            (sum, e) => sum + Number(e.cost),
            0,
          );
          const isActive = activeCategories.includes(c.category);
          const categoryColor = colorMap[c.category] ?? "#CCCCCC";
          return (
            <div
              key={c.category}
              onClick={() => toggleCategory(c.category)}
              className={`cursor-pointer flex justify-between items-center border-l-4 pl-2 transition-opacity ${
                isActive
                  ? "opacity-100"
                  : "opacity-40"
              }`}
              style={{
                borderColor: isActive ? categoryColor : "#D1D5DB"
              }}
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
