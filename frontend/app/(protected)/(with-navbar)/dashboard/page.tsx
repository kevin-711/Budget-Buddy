"use client";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { AlertTriangle, GraduationCap } from "lucide-react";

import dayjs from "dayjs";

import {
  Plus,
  CreditCard,
  PieChart,
  DollarSign,
  TrendingUp,
} from "lucide-react";

import { getSubscriptions, getExpenses, getBudget, getUser } from "@/api/api";
import { Expense, BudgetProps } from "../../../types/types";
import DataInsights from "./dataInsights/DataInsights";

export default function Dashboard() {
  const router = useRouter();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [totalBudget, setTotalBudget] = useState(0);
  const [totalSpent, setTotalSpent] = useState(0);
  const [profileType, setProfileType] = useState<string>("");

  const handleSelect = (path: string) => {
    router.push(path);
  };

  const totalTransactions = expenses.length;
  const budgetRemaining = totalBudget - totalSpent;
  const isBudgetExceeded = budgetRemaining < 0;
  const percentUsed = totalBudget > 0 ? totalSpent / totalBudget : 0;
  let budgetColor = "text-green-600";
  if (percentUsed >= 0.9) {
    budgetColor = "text-red-600";
  } else if (percentUsed >= 0.6) {
    budgetColor = "text-orange-500";
  }

  const [page, setPage] = useState(1);
  const pageSize = 7;
  const [hasMore, setHasMore] = useState(true);
  const [subs, setSubs] = useState<Expense[]>([]);
  const [subscriptionTotal, setSubscriptionTotal] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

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
        setTotalCount(res.total);
        setSubscriptionTotal(res.totalMonthly);
      }
      const bud = await getBudget();
      if (bud?.budgets) {
        const tot = bud.budgets.reduce(
          (sum: number, item: BudgetProps) => sum + item.budget,
          0,
        );
        const spent = bud.budgets.reduce(
          (sum: number, item: BudgetProps) => sum + item.spent,
          0,
        );
        setTotalBudget(tot);
      }
    })();
  }, [page]);

  useEffect(() => {
    (async () => {
      const endDate = dayjs();
      const startDate = dayjs().subtract(1, "month");

      const res = await getExpenses(startDate, endDate);
      if (res?.expenses) {
        setExpenses(res.expenses);
        const spent = res.expenses.reduce(
          (sum: number, item: Expense) => sum + item.amount,
          0,
        );
        setTotalSpent(spent);
      }
    })();
  }, []);

  return (
    <>
      {totalBudget > 0 && budgetRemaining < 0 && (
        <div className="mb-8 bg-red-50 border-4 border-red-800 p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-6 h-6 text-red-800" />
            <div>
              <h3 className="text-red-800 font-bold text-lg">
                Budget Exceeded
              </h3>
              <p className="text-red-600 text-sm">
                You are over your monthly budget by $
                {Math.abs(budgetRemaining).toFixed(2)}.
              </p>
            </div>
          </div>
        </div>
      )}
      <div className="min-h-screen bg-gray-100">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="mb-8">
            <div className="bg-white border-4 border-gray-800 p-6">
              <h2 className="text-lg text-gray-800 mb-4">
                Monthly Spending Summary
              </h2>
              <div className="grid grid-cols-3 gap-4">
                <div className="border-2 border-gray-400 p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <DollarSign className="w-5 h-5 text-gray-500" />
                    <span className="text-sm text-gray-500">Total Spent</span>
                  </div>
                  <div className="text-2xl text-gray-800">
                    ${totalSpent.toFixed(2)}
                  </div>
                </div>

                <div className="border-2 border-gray-400 p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingUp className="w-5 h-5 text-gray-500" />
                    <span className="text-sm text-gray-500">
                      Budget Remaining
                    </span>
                  </div>
                  <div className={`text-2xl ${budgetColor}`}>
                    {totalBudget > 0
                      ? `$ ${budgetRemaining.toFixed(2)}`
                      : "N/A"}
                  </div>
                </div>

                <div className="border-2 border-gray-400 p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <PieChart className="w-5 h-5 text-gray-500" />
                    <span className="text-sm text-gray-500">Transactions</span>
                  </div>
                  <div className="text-2xl text-gray-800">
                    {totalTransactions}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className={`grid grid-cols-1 ${profileType === 'Student' || profileType === 'University Students' ? 'lg:grid-cols-3' : 'lg:grid-cols-2'} gap-8 mb-8`}>
            <DataInsights />
            
            <div className="bg-white border-4 border-gray-800 p-6 flex flex-col">
              <h2 className="text-lg text-gray-800 mb-4">
                Active Subscriptions
              </h2>

              <div
                className="space-y-3  max-h-[550px] min-h-[550px] overflow-y-scroll pr-2"
                onScroll={handleScroll}
              >
                {subs.length === 0 && isLoading && (
                  <div className="space-y-3">
                    {Array.from({ length: 7 }).map((_, i) => (
                      <div
                        key={i}
                        className="border-2 border-gray-400 p-4 h-[72px] animate-pulse bg-gray-100"
                      />
                    ))}
                  </div>
                )}
                {subs.map((s, index) => (
                  <div
                    key={s.id || index}
                    className="border-2 border-gray-400 p-4 flex justify-between items-center"
                  >
                    <div>
                      <div className="text-gray-800">{s.name}</div>
                      <div className="text-sm text-gray-500">Monthly</div>
                    </div>
                    <div className="text-gray-800">
                      ${Number(s.amount).toFixed(2)}
                    </div>
                  </div>
                ))}

                <div className="h-10 flex items-center justify-center">
                  {isLoading ? (
                    <span className="text-sm text-gray-500">
                      Loading more...
                    </span>
                  ) : !hasMore && subs.length > 0 ? (
                    <span className="text-sm text-gray-400 italic">
                      This is the end
                    </span>
                  ) : null}
                </div>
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
          </div>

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
    </>
  );
}
