"use client";
import {
  Chart as ChartJS,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Tooltip,
  Legend,
} from "chart.js";
import { Line } from "react-chartjs-2";

ChartJS.register(
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Tooltip,
  Legend,
);

type TimeSeriesCategory = {
  category: string;
  data: Record<string, number>;
};

type SpendingOverTimeProps = {
  data: TimeSeriesCategory[];
};

const colorMap: Record<string, string> = {
  "Food & Dining": "#384455",
  Transportation: "#4B5563",
  Entertainment: "#6B7280",
  Utilities: "#9CA3AF",
  Rent: "#D1D5DB",
};

const options = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: true },
  },
};

export default function SpendingOverTime({ data }: SpendingOverTimeProps) {
  const allKeys = new Set<string>();

  data.forEach((c) => {
    Object.keys(c.data).forEach((k) => allKeys.add(k));
  });

  const sortedKeys = Array.from(allKeys).sort();

  const datasets = data.map((c) => ({
    label: c.category,
    data: sortedKeys.map((k) => c.data[k] ?? 0),
    borderColor: colorMap[c.category] ?? "#CCCCCC",
    backgroundColor: colorMap[c.category] ?? "#CCCCCC",
    tension: 0.3,
    fill: false,
  }));

  const chartData = {
    labels: sortedKeys,
    datasets,
  };

  return (
    <div className="h-80">
      <Line data={chartData} options={options} />
    </div>
  );
}
