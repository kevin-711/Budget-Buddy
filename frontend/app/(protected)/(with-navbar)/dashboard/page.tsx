"use client";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import dayjs from "dayjs";

import {
  AlertTriangle,
  GraduationCap,
  Plus,
  CreditCard,
  PieChart,
  DollarSign,
  TrendingUp,
  MailWarning,
  Info,
  CheckCircle2,
  Clock
} from "lucide-react";

import { getSubscriptions, getExpenses, getBudget, getUser, resendVerificationEmail } from "@/api/api";
import { Expense, BudgetProps } from "../../../types/types";
import DataInsights from "./dataInsights/DataInsights";

export default function Dashboard() {
  const router = useRouter();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [budgets, setBudgets] = useState<BudgetProps[]>([]);
  const [profileType, setProfileType] = useState<string>("");
  const [isVerified, setIsVerified] = useState<boolean>(true);

  const [page, setPage] = useState(1);
  const pageSize = 7;
  const [hasMore, setHasMore] = useState(true);
  const [subs, setSubs] = useState<Expense[]>([]);
  const [subscriptionTotal, setSubscriptionTotal] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  const [isResending, setIsResending] = useState(false);
  const [resendText, setResendText] = useState("Resend Email");

  const handleSelect = (path: string) => {
    router.push(path);
  };

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, clientHeight, scrollHeight } = e.currentTarget;
    if (scrollHeight - scrollTop <= clientHeight + 5) {
      if (hasMore) {
        setPage((prev) => prev + 1);
      }
    }
  };

  const handleResend = async () => {
    setIsResending(true);
    setResendText("Sending...");
    const res = await resendVerificationEmail();
    if (res && res.success) {
      setResendText("Sent!");
      setTimeout(() => {
        setResendText("Resend Email");
        setIsResending(false);
      }, 3000);
    } else {
      setResendText("Failed");
      setIsResending(false);
    }
  };

  useEffect(() => {
    (async () => {
      try {
        const user = await getUser();
        if (user) {
          if (user.profileType) setProfileType(user.profileType);
          if (user.isVerified !== undefined) setIsVerified(user.isVerified);
        }
      } catch (error) {
        console.error("Failed to fetch user profile", error);
      }
    })();
  }, []);

  useEffect(() => {
    (async () => {
      setIsLoading(true);
      const res = await getSubscriptions(page, pageSize);
      if (res?.subs) {
        setSubs((prev) => (page === 1 ? res.subs : [...prev, ...res.subs]));
        setHasMore(res.hasMore);
        setTotalCount(res.total);
        setSubscriptionTotal(res.totalMonthly);
      }
      const bud = await getBudget();
      if (bud?.budgets) {
        setBudgets(bud.budgets);
      }
      setIsLoading(false);
    })();
  }, [page]);

  useEffect(() => {
    (async () => {
      const endDate = dayjs();
      const startDate = dayjs().subtract(1, "month");
      const res = await getExpenses(startDate, endDate);
      if (res?.expenses) {
        setExpenses(res.expenses);
      }
    })();
  }, []);

  const standardBudgets = budgets.filter(b => b.category !== 'Tuition');
  const standardTotalBudget = standardBudgets.reduce((sum, item) => sum + Number(item.budget), 0);

  const standardExpenses = expenses.filter(e => e.category !== 'Tuition');
  const tuitionExpenses = expenses.filter(e => e.category === 'Tuition');

  const standardTotalSpent = standardExpenses.reduce((sum, item) => sum + Number(item.amount), 0);
  const standardTransactionsCount = standardExpenses.length;
  
  const budgetRemaining = standardTotalBudget - standardTotalSpent;
  const percentUsed = standardTotalBudget > 0 ? Math.min(standardTotalSpent / standardTotalBudget, 1) : 0;
  
  let budgetColor = "text-green-600";
  let progressColor = "bg-green-500";
  if (percentUsed >= 0.9) {
    budgetColor = "text-red-600";
    progressColor = "bg-red-500";
  } else if (percentUsed >= 0.6) {
    budgetColor = "text-orange-500";
    progressColor = "bg-orange-500";
  }

  const today = dayjs();
  const endOfMonth = today.endOf('month');
  const daysLeftInMonth = Math.max(1, endOfMonth.diff(today, 'day'));
  const safeToSpendToday = budgetRemaining > 0 
    ? (budgetRemaining / daysLeftInMonth).toFixed(2) 
    : "0.00";

  const tuitionBudgetObj = budgets.find(b => b.category === 'Tuition');
  const tuitionBudgetAmount = tuitionBudgetObj ? Number(tuitionBudgetObj.budget) : 0;

  const totalTuitionPaid = tuitionExpenses
    .filter(e => e.isPaid === true)
    .reduce((sum, item) => sum + Number(item.amount), 0);

  const tuitionUnpaid = tuitionExpenses
    .filter(e => e.isPaid === false)
    .reduce((sum, item) => sum + Number(item.amount), 0);

  const tuitionPercent = tuitionBudgetAmount > 0 
    ? Math.min(totalTuitionPaid / tuitionBudgetAmount, 1) * 100 
    : 0;

  return (
    <>
      {!isVerified && (
        <div className="bg-yellow-300 border-b-4 border-gray-800 p-3 flex items-center justify-center gap-3">
          <MailWarning className="w-5 h-5 text-gray-800" />
          <span className="text-gray-800 font-bold text-sm">
            Please verify your email address to unlock all features.
          </span>
          <button 
            onClick={handleResend}
            disabled={isResending || resendText === "Sent!"}
            className="ml-4 text-xs bg-gray-800 text-white px-3 py-1 hover:bg-gray-700 font-bold border-2 border-transparent hover:border-white transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {resendText}
          </button>
        </div>
      )}

      <div className="min-h-screen bg-gray-100">
        <div className="max-w-7xl mx-auto px-6 py-8">
          
          {(budgetRemaining < 0 || percentUsed >= 0.9) && standardTotalBudget > 0 && (
            <div className="mb-8 bg-white border-4 border-gray-800 p-5 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              <h3 className="text-gray-800 font-bold text-xl mb-3 flex items-center gap-2">
                <AlertTriangle className="w-6 h-6 text-red-600" />
                Needs Attention
              </h3>
              <ul className="space-y-2">
                {budgetRemaining < 0 && (
                  <li className="flex items-start gap-2 text-red-700 font-semibold">
                    <span className="mt-1">•</span>
                    <span>You have exceeded your standard monthly budget by ${Math.abs(budgetRemaining).toFixed(2)}.</span>
                  </li>
                )}
                {percentUsed >= 0.9 && budgetRemaining >= 0 && (
                  <li className="flex items-start gap-2 text-orange-600 font-semibold">
                    <span className="mt-1">•</span>
                    <span>You have used {(percentUsed * 100).toFixed(0)}% of your monthly budget.</span>
                  </li>
                )}
              </ul>
            </div>
          )}

          <div className="mb-8">
            <div className="bg-white border-4 border-gray-800 p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                  <Info className="w-6 h-6" /> Standard Monthly Spending
                </h2>
                <span className="text-xs font-bold text-gray-500 bg-gray-200 px-3 py-1 uppercase tracking-wider">
                  Tuition Excluded
                </span>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="border-2 border-gray-800 p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <DollarSign className="w-5 h-5 text-gray-600" />
                    <span className="text-sm font-bold text-gray-600 uppercase tracking-wider">Total Spent</span>
                  </div>
                  <div className="text-3xl font-black text-gray-800">
                    ${standardTotalSpent.toFixed(2)}
                  </div>
                </div>

                <div className="border-2 border-gray-800 p-4 relative overflow-hidden flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="w-5 h-5 text-gray-600" />
                        <span className="text-sm font-bold text-gray-600 uppercase tracking-wider">Remaining</span>
                      </div>
                    </div>
                    <div className={`text-3xl font-black ${budgetColor}`}>
                      {standardTotalBudget > 0 ? `$${Math.max(0, budgetRemaining).toFixed(2)}` : "N/A"}
                    </div>
                  </div>
                  
                  {standardTotalBudget > 0 && (
                    <div className="mt-4">
                      <div className="w-full h-3 border-2 border-gray-800 bg-gray-200 mb-2">
                        <div 
                          className={`h-full ${progressColor} transition-all duration-500`} 
                          style={{ width: `${percentUsed * 100}%` }}
                        ></div>
                      </div>
                      <p className="text-sm font-bold text-gray-600">
                        Safe to spend today: <span className="text-gray-800">${safeToSpendToday}</span>
                      </p>
                    </div>
                  )}
                </div>

                <div className="border-2 border-gray-800 p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <PieChart className="w-5 h-5 text-gray-600" />
                    <span className="text-sm font-bold text-gray-600 uppercase tracking-wider">Transactions</span>
                  </div>
                  <div className="text-3xl font-black text-gray-800">
                    {standardTransactionsCount}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className={`grid grid-cols-1 ${profileType === 'University Students' ? 'lg:grid-cols-3' : 'lg:grid-cols-2'} gap-8 mb-8`}>
            <DataInsights />
            <div className="bg-white border-4 border-gray-800 p-6 flex flex-col shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                <CreditCard className="w-6 h-6" /> Active Subscriptions
              </h2>
              <div className="space-y-3 max-h-[550px] overflow-y-auto pr-2" onScroll={handleScroll}>
                {subs.map((s, index) => (
                  <div key={s.id || index} className="border-2 border-gray-800 p-4 flex justify-between items-center hover:bg-gray-50">
                    <div>
                      <div className="font-bold text-gray-800">{s.name}</div>
                      <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mt-1">Monthly</div>
                    </div>
                    <div className="font-bold text-gray-800 text-lg">${Number(s.amount).toFixed(2)}</div>
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t-4 border-gray-800 flex justify-between mt-auto">
                <span className="font-bold text-gray-800 uppercase tracking-wider">Total Monthly</span>
                <span className="text-2xl font-black text-gray-800">${(subscriptionTotal || 0).toFixed(2)}</span>
              </div>
            </div>

            {profileType === 'University Students' && (
              <div className="bg-white border-4 border-gray-800 p-6 flex flex-col shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <GraduationCap className="w-7 h-7 text-gray-800" />
                    <h2 className="text-xl font-bold text-gray-800">Tuition Tracker</h2>
                  </div>
                  {tuitionBudgetAmount > 0 && tuitionUnpaid === 0 && (
                    <span className="bg-green-100 text-green-800 border-2 border-green-800 text-xs font-bold px-2 py-1 uppercase flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Fully Paid
                    </span>
                  )}
                </div>
                
                <div className="border-2 border-gray-800 p-5 flex flex-col flex-grow bg-blue-50 relative overflow-hidden">
                  {tuitionBudgetAmount > 0 ? (
                    <>
                      <div className="mb-4">
                        <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Target Budget</div>
                        <div className="text-2xl font-black text-gray-800">${tuitionBudgetAmount.toFixed(2)}</div>
                      </div>
                      <div className="w-full h-3 border-2 border-gray-800 bg-white mb-6">
                        <div className="h-full bg-blue-600 transition-all duration-500" style={{ width: `${tuitionPercent}%` }}></div>
                      </div>
                      <div className="grid grid-cols-2 gap-4 mt-auto">
                        <div className="border-2 border-gray-800 bg-white p-3">
                          <div className="flex items-center gap-1 text-xs font-bold text-gray-500 uppercase mb-1">
                            <CheckCircle2 className="w-4 h-4 text-green-600" /> Paid
                          </div>
                          <div className="text-lg font-black text-gray-800">${totalTuitionPaid.toFixed(2)}</div>
                        </div>
                        <div className="border-2 border-gray-800 bg-white p-3">
                          <div className="flex items-center gap-1 text-xs font-bold text-gray-500 uppercase mb-1">
                            <Clock className="w-4 h-4 text-orange-500" /> Unpaid
                          </div>
                          <div className="text-lg font-black text-gray-800">${tuitionUnpaid.toFixed(2)}</div>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full text-center">
                      <div className="text-gray-500 font-bold mb-2">No Tuition Budget Set</div>
                      <button onClick={() => handleSelect("/budget")} className="text-xs border-2 border-gray-800 bg-white px-3 py-2 font-bold uppercase">Set Budget</button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="flex gap-4 justify-center mt-12">
            <button onClick={() => handleSelect("/expenses")} className="flex items-center gap-2 border-4 border-gray-800 bg-gray-800 text-white px-8 py-4 font-bold uppercase shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              <Plus className="w-5 h-5" /> Add Expense
            </button>
            <button onClick={() => handleSelect("/subscription")} className="flex items-center gap-2 border-4 border-gray-800 bg-white text-gray-800 px-8 py-4 font-bold uppercase shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              <CreditCard className="w-5 h-5" /> Subscriptions
            </button>
          </div>
        </div>
      </div>
    </>
  );
}