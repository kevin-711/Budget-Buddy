"use client";
import { AlertTriangle, DollarSign, TrendingUp, PieChart } from "lucide-react";
import { Dayjs } from "dayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";

interface SpendingSummaryProps {
  totalSpent: number;
  totalBudget: number;
  totalTransactions: number;
  selectedMonth: Dayjs | null;
  setSelectedMonth: (month: Dayjs | null) => void;
}

export default function Overview({
  totalSpent,
  totalBudget,
  totalTransactions,
  selectedMonth,
  setSelectedMonth,
}: SpendingSummaryProps) {
  const budgetRemaining = totalBudget - totalSpent;
  const percentUsed = totalBudget > 0 ? totalSpent / totalBudget : 0;

  let budgetColor = "text-green-600";
  if (percentUsed >= 0.9) {
    budgetColor = "text-red-600";
  } else if (percentUsed >= 0.6) {
    budgetColor = "text-orange-500";
  }

  return (
    <>
      {totalBudget > 0 && budgetRemaining < 0 && (
        <div className="mb-8 bg-red-50 border-4 border-red-800 p-4 flex items-center gap-3">
          <AlertTriangle className="w-6 h-6 text-red-800" />
          <div>
            <h3 className="text-red-800 font-bold text-lg">Budget Exceeded</h3>
            <p className="text-red-600 text-sm">
              You are over your monthly budget by $
              {Math.abs(budgetRemaining).toFixed(2)}.
            </p>
          </div>
        </div>
      )}

      <div className="mb-8">
        <div className="bg-white border-4 border-gray-800 p-6 flex flex-col transition-all duration-300">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
            <h2 className="text-lg font-semibold text-gray-800">
              Monthly Spending Summary
            </h2>

            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <div className="flex items-center">
                <DatePicker
                  label="Select Month"
                  value={selectedMonth}
                  onChange={(newValue) => setSelectedMonth(newValue)}
                  views={["year", "month"]}
                  openTo="month"
                  slotProps={{
                    textField: {
                      size: "small",
                      sx: {
                        "& .MuiOutlinedInput-root": {
                          borderRadius: "0px",
                          "& fieldset": {
                            borderWidth: "2px",
                            borderColor: "#1f2937",
                          },
                          "&:hover fieldset": {
                            borderColor: "#1f2937",
                          },
                          "&.Mui-focused fieldset": {
                            borderColor: "#1f2937",
                          },
                        },
                      },
                    },
                  }}
                />
              </div>
            </LocalizationProvider>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="border-2 border-gray-400 p-4">
              <div className="flex items-center gap-2 mb-2 text-gray-500">
                <DollarSign className="w-5 h-5" />
                <span className="text-sm font-medium">Total Spent</span>
              </div>
              <div className="text-2xl text-gray-800">
                ${totalSpent.toFixed(2)}
              </div>
            </div>

            <div className="border-2 border-gray-400 p-4">
              <div className="flex items-center gap-2 mb-2 text-gray-500">
                <TrendingUp className="w-5 h-5" />
                <span className="text-sm font-medium">Budget Remaining</span>
              </div>
              <div className={`text-2xl font-bold ${budgetColor}`}>
                {totalBudget > 0 ? `$ ${budgetRemaining.toFixed(2)}` : "N/A"}
              </div>
            </div>

            <div className="border-2 border-gray-400 p-4">
              <div className="flex items-center gap-2 mb-2 text-gray-500">
                <PieChart className="w-5 h-5" />
                <span className="text-sm font-medium">Transactions</span>
              </div>
              <div className="text-2xl text-gray-800">{totalTransactions}</div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
