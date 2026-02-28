"use client";

import { useState, useMemo } from "react";
import dayjs, { Dayjs } from "dayjs";

import { Expense, Category } from "@/app/types/types";
import SpendingByCategory from "./graphs/SpendingByCategory";
import SpendingOverTime from "./graphs/SpendingOverTime";

import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { FormControl, InputLabel, Select, MenuItem } from "@mui/material";
import { ToggleButton, ToggleButtonGroup } from "@mui/material";
import PieChartIcon from "@mui/icons-material/PieChart";
import ShowChartIcon from "@mui/icons-material/ShowChart";

type ChartType = "category" | "time";
type Grouping = "day" | "week" | "month";

function formatDateKey(date: Date, grouping: Grouping) {
  const d = new Date(date);

  if (grouping === "day") {
    return d.toISOString().split("T")[0];
  }

  if (grouping === "week") {
    const first = new Date(d);
    first.setDate(d.getDate() - d.getDay());
    return first.toISOString().split("T")[0];
  }

  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export default function DataInsights({ data }: { data: Expense[] }) {
  const [chartType, setChartType] = useState<ChartType>("category");
  const [grouping, setGrouping] = useState<Grouping>("day");

  const [startDate, setStartDate] = useState<Dayjs | null>(
    dayjs().startOf("month"),
  );
  const [endDate, setEndDate] = useState<Dayjs | null>(dayjs().endOf("month"));

  // Group expenses by category
  const groupedExpenses: Category[] = useMemo(() => {
    return Object.values(
      data.reduce<Record<string, Category>>((acc, expense) => {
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
  }, [data]);

  const timeSeriesData = useMemo(() => {
    return groupedExpenses.map((c) => {
      const bucket: Record<string, number> = {};

      for (const e of c.expenses) {
        const timestamp = new Date(e.date).getTime();

        const afterStart = startDate
          ? timestamp >= startDate.toDate().getTime()
          : true;

        const beforeEnd = endDate
          ? timestamp <= endDate.toDate().getTime()
          : true;

        if (!afterStart || !beforeEnd) continue;

        const key = formatDateKey(new Date(e.date), grouping);
        bucket[key] = (bucket[key] ?? 0) + Number(e.cost);
      }

      return {
        category: c.category,
        data: bucket,
      };
    });
  }, [groupedExpenses, grouping, startDate, endDate]);

  const toggleChart = () => {
    setChartType((prev) => (prev === "category" ? "time" : "category"));
  };

  return (
    <div className="bg-white border-4 border-gray-800 p-6 flex flex-col transition-all duration-300 ease-in-out">
      <div className="flex justify-between items-center pb-4">
        <h2 className="text-lg font-semibold text-gray-800">
          {chartType === "category"
            ? "Spending by Category"
            : "Spending Over Time"}
        </h2>

        <ToggleButtonGroup
          value={chartType}
          exclusive
          onChange={(_, newValue) => {
            if (newValue !== null) setChartType(newValue);
          }}
          size="small"
          sx={{
            "& .MuiToggleButton-root": {
              borderRadius: "0px",
              textTransform: "none",
              px: 2,
            },
          }}
        >
          <ToggleButton value="category">
            <PieChartIcon sx={{ mr: 1 }} />
            Category
          </ToggleButton>

          <ToggleButton value="time">
            <ShowChartIcon sx={{ mr: 1 }} />
            Timeline
          </ToggleButton>
        </ToggleButtonGroup>
      </div>

      <div className="pt-4">
        {chartType === "category" ? (
          <SpendingByCategory data={groupedExpenses} />
        ) : (
          <SpendingOverTime data={timeSeriesData} />
        )}
      </div>

      {chartType === "time" && (
        <LocalizationProvider dateAdapter={AdapterDayjs}>
          <div className="flex items-center gap-4 mb-4 pt-6 flex-nowrap overflow-x-auto">
            <FormControl size="small" sx={{ minWidth: 140 }}>
              <InputLabel>Interval</InputLabel>
              <Select
                value={grouping}
                label="Interval"
                onChange={(e) => setGrouping(e.target.value as Grouping)}
              >
                <MenuItem value="day">Daily</MenuItem>
                <MenuItem value="week">Weekly</MenuItem>
                <MenuItem value="month">Monthly</MenuItem>
              </Select>
            </FormControl>

            <DatePicker
              label="Start Date"
              value={startDate}
              onChange={(newValue) => setStartDate(newValue)}
              slotProps={{
                textField: {
                  size: "small",
                },
              }}
            />

            <DatePicker
              label="End Date"
              value={endDate}
              minDate={startDate ?? undefined}
              onChange={(newValue) => setEndDate(newValue)}
              slotProps={{
                textField: {
                  size: "small",
                },
              }}
            />
          </div>
        </LocalizationProvider>
      )}
    </div>
  );
}
