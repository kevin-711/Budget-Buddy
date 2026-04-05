"use client";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { GraduationCap, Plus, CreditCard } from "lucide-react";
import dayjs from "dayjs";

import { getSubscriptions, getExpenses, getBudget, getUser } from "@/api/api";
import { Expense, Sub, BudgetProps } from "../../../types/types";
import IncomeCharts from "../../../../components/IncomeCharts";
import Overview from "./overview/overview";
import DataInsights from "./dataInsights/dataInsights";
import AnomalyDetetion from "./anomalies/anomalies";

export default function Dashboard() {
  const router = useRouter();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [totalBudget, setTotalBudget] = useState(0);
  const [totalSpent, setTotalSpent] = useState(0);
  const [profileType, setProfileType] = useState<string>("");

  const handleSelect = (path: string) => {
    router.push(path);
  };

  const [page, setPage] = useState(1);
  const pageSize = 7;
  const [hasMore, setHasMore] = useState(true);
  const [subs, setSubs] = useState<Sub[]>([]);
  const [subscriptionTotal, setSubscriptionTotal] = useState(0);
  const [selectedMonth, setSelectedMonth] = useState<dayjs.Dayjs | null>(
    dayjs(),
  );

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, clientHeight, scrollHeight } = e.currentTarget;
    if (scrollHeight - scrollTop <= clientHeight + 5) {
      if (hasMore) {
        setPage((prev) => prev + 1);
      }
    }
  };

  useEffect(() => {
    (async () => {
      try {
        const user = await getUser();
        if (user && user.profileType) {
          setProfileType(user.profileType);
        }
      } catch (error) {
        console.error("Failed to fetch user profile", error);
      }
    })();
  }, []);

  useEffect(() => {
    (async () => {
      const res = await getSubscriptions(page, pageSize);
      if (res?.subs) {
        setSubs((prev) => (page === 1 ? res.subs : [...prev, ...res.subs]));
        setHasMore(res.hasMore);
        setSubscriptionTotal(res.totalMonthly);
      }
      const bud = await getBudget();
      if (bud?.budgets) {
        const tot = bud.budgets.reduce(
          (sum: number, item: BudgetProps) => sum + item.budget,
          0,
        );
        setTotalBudget(tot);
      }
    })();
  }, [page]);

  useEffect(() => {
    (async () => {
      if (!selectedMonth) return;

      const startDate = selectedMonth.startOf("month");
      const endDate = selectedMonth.endOf("month");

      const res = await getExpenses(startDate, endDate);
      if (res?.expenses) {
        setExpenses(res.expenses);
        const spent = res.expenses.reduce(
          (sum: number, item: Expense) => sum + item.amount,
          0,
        );
        setTotalSpent(spent);
      } else {
        setExpenses([]);
        setTotalSpent(0);
      }
    })();
  }, [selectedMonth]);

  return (
    <>
      <div className="min-h-screen bg-gray-100">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <Overview
            totalSpent={totalSpent}
            totalBudget={totalBudget}
            totalTransactions={expenses.length}
            selectedMonth={selectedMonth}
            setSelectedMonth={setSelectedMonth}
          />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
            <DataInsights />

            <div className="bg-white border-4 border-gray-800 p-6 flex flex-col">
              <h2 className="text-lg text-gray-800 mb-4">
                Active Subscriptions
              </h2>
              <div
                className="space-y-3 max-h-[550px] overflow-y-auto pr-2"
                onScroll={handleScroll}
              >
                {subs.map((s, index) => (
                  <div
                    key={s.id || index}
                    className="border-2 border-gray-400 p-4 flex justify-between items-center"
                  >
                    <div>
                      <div className="text-gray-800">{s.name}</div>
                      <div className="text-sm text-gray-500">{s.billingCycle.charAt(0).toUpperCase() + s.billingCycle.slice(1)}</div>
                    </div>
                    <div className="text-gray-800">
                      ${Number(s.amount).toFixed(2)}
                    </div>
                  </div>
                ))}
                {!hasMore && subs.length > 0 && (
                  <div className="text-center text-sm text-gray-400 py-4 italic">
                    This is the end
                  </div>
                )}
              </div>
              <div className="mt-4 pt-4 border-t-2 border-gray-300 flex justify-between mt-auto">
                <span className="text-gray-800">Total Monthly</span>
                <span className="text-xl text-gray-800">
                  ${(subscriptionTotal || 0).toFixed(2)}
                </span>
              </div>
            </div>

            {(profileType === "Student" ||
              profileType === "University Students") &&
              (() => {
                const tuitionExpenses = expenses.filter(
                  (e) => e.category === "Tuition",
                );
                const totalTuitionSpent = tuitionExpenses.reduce(
                  (sum, item) => sum + item.amount,
                  0,
                );
                const recentTuitionNames = tuitionExpenses
                  .slice(0, 2)
                  .map((e) => e.name)
                  .join(", ");
                return (
                  <div className="bg-white border-4 border-gray-800 p-6 flex flex-col">
                    <div className="flex items-center gap-3 mb-4">
                      <GraduationCap className="w-6 h-6 text-gray-800" />
                      <h2 className="text-lg text-gray-800">
                        Tuition & Education
                      </h2>
                    </div>
                    <div className="border-2 border-gray-400 p-4 flex flex-col flex-grow">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-bold text-gray-800">
                          Education Tracker
                        </span>
                        <span className="text-sm font-bold text-blue-600">
                          {tuitionExpenses.length} Transactions
                        </span>
                      </div>
                      <div className="text-sm text-gray-600 mb-4">
                        Recent:{" "}
                        <span className="font-semibold text-gray-800">
                          {recentTuitionNames || "No recent expenses"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between border-t-2 border-dashed border-gray-300 pt-3 mt-auto">
                        <span className="text-gray-500">
                          Total Education Spent
                        </span>
                        <span className="text-xl font-bold text-gray-800">
                          ${totalTuitionSpent.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })()}

            {profileType === "Working Adults" && <IncomeCharts />}
          </div>

          <AnomalyDetetion />

          <div className="flex gap-4 justify-center">
            <button
              onClick={() => handleSelect("/expenses")}
              className="flex items-center gap-2 border-4 border-gray-800 bg-gray-800 text-white px-8 py-4 hover:bg-gray-700 transition-colors"
            >
              <Plus className="w-5 h-5" /> ADD EXPENSE
            </button>
            <button
              onClick={() => handleSelect("/subscription")}
              className="flex items-center gap-2 border-4 border-gray-800 bg-white text-gray-800 px-8 py-4 hover:bg-gray-100 transition-colors"
            >
              <CreditCard className="w-5 h-5" /> VIEW SUBSCRIPTIONS
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
