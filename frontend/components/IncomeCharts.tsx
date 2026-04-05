"use client";

import { useState, useEffect, useMemo } from "react";
import dayjs, { Dayjs } from "dayjs";

import { Expense } from "@/app/types/types";
import { getExpenses, getIncome } from "@/api/api";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
const categoryStartDate = dayjs().startOf("month");
const categoryEndDate = dayjs().endOf("month");

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

export default function IncomeCharts() {
  const [income, setIncome] = useState<number>(0);
  const [expenses, setExpenses] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [startDate, setStartDate] = useState<Dayjs | null>(
    dayjs().startOf("month"),
  );
  const [endDate, setEndDate] = useState<Dayjs | null>(dayjs().endOf("month"));

  useEffect(() => {
    const fetchAll = async () => {
      try {
        setLoading(true);
        setError(null);

        const data = await getExpenses(startDate, endDate);
        setExpenses(data.expenses.reduce((sum: number, exp: Expense) => sum + Number(exp.amount), 0));
        const inc = await getIncome(startDate, endDate);
        setIncome(inc.totalIncome);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchAll();
  }, [startDate, endDate]);

  const chartData = {
    labels: ["Income", "Expenses"],
    datasets: [
      {
        label: "Amount ($)",
        data: [income, expenses],
        backgroundColor: ["#1F2937", "#9CA3AF"], 
        borderRadius: 8,
        barPercentage: 0.6,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false, // Hidden because the x-axis labels already explain the bars
      },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            return ` $${context.raw.toFixed(2)}`;
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: "#F3F4F6",
        },
        ticks: {
          color: "#6B7280",
          callback: (value: any) => `$${value}`,
        },
        border: {
          display: false,
        }
      },
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: "#374151",
          font: {
            weight: "bold" as const,
          },
        },
        border: {
          display: false,
        }
      },
    },
  };

  return (
    <div className="bg-white border-4 border-gray-800 p-6 flex flex-col transition-all duration-300 ease-in-out">
      {/* Box Header */}
      <div className="flex justify-between items-center pb-4 mb-2">
        <h2 className="text-lg font-semibold text-gray-800 uppercase tracking-tight">
          Income vs Expenses
        </h2>
      </div>

      {/* Box Content / Chart Area */}
      <div className="pt-2 w-full h-128 relative">
        {loading ? (
          <div className="absolute inset-0 flex items-center justify-center text-gray-400 animate-pulse">
            Loading data...
          </div>
        ) : error ? (
          <div className="absolute inset-0 flex items-center justify-center text-red-500">
            {error}
          </div>
        ) : (
          <Bar data={chartData} options={options} />
        )}
      </div>
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <div className="flex flex-row items-center gap-4 mb-4 pt-6 overflow-x-auto no-scrollbar">
          <DatePicker
            label="From"
            value={startDate}
            onChange={(val) => setStartDate(val)}
            slotProps={{ textField: { size: "small" } }}
          />
          <DatePicker
            label="To"
            value={endDate}
            minDate={startDate ?? undefined}
            onChange={(val) => setEndDate(val)}
            slotProps={{ textField: { size: "small" } }}
          />
        </div>
      </LocalizationProvider>
    </div>
  );
}
