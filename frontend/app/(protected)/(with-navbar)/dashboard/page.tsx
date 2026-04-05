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

import { 
  getSubscriptions, 
  getExpenses, 
  getBudget, 
  getUser, 
  resendVerificationEmail 
} from "@/api/api";
import { Expense, Sub, BudgetProps } from "../../../types/types";
import IncomeCharts from "../../../../components/IncomeCharts";
import Overview from "./overview/overview";
import DataInsights from "./dataInsights/DataInsights";
import AnomalyDetetion from "./anomalies/anomalies";

export default function Dashboard() {
  const router = useRouter();
  
  // State
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [budgets, setBudgets] = useState<BudgetProps[]>([]);
  const [profileType, setProfileType] = useState<string>("");
  const [isVerified, setIsVerified] = useState<boolean>(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [subs, setSubs] = useState<Sub[]>([]);
  const [subscriptionTotal, setSubscriptionTotal] = useState(0);
  const [selectedMonth, setSelectedMonth] = useState<dayjs.Dayjs | null>(dayjs());
  const [totalBudget, setTotalBudget] = useState(0);
  const [totalSpent, setTotalSpent] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [resendText, setResendText] = useState("Resend Email");

  const pageSize = 7;

  // Handlers
  const handleSelect = (path: string) => router.push(path);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, clientHeight, scrollHeight } = e.currentTarget;
    if (scrollHeight - scrollTop <= clientHeight + 5 && hasMore) {
      setPage((prev) => prev + 1);
    }
  };

  const handleResend = async () => {
    setIsResending(true);
    setResendText("Sending...");
    const res = await resendVerificationEmail();
    if (res && res.success) {
      setResendText("Sent!");
      setTimeout(() => { setResendText("Resend Email"); setIsResending(false); }, 3000);
    } else {
      setResendText("Failed");
      setIsResending(false);
    }
  };

  // Data Fetching
  useEffect(() => {
    (async () => {
      try {
        const user = await getUser();
        if (user) {
          setProfileType(user.profileType || "");
          setIsVerified(user.isVerified ?? true);
        }
      } catch (error) { console.error("User fetch failed", error); }
    })();
  }, []);

  useEffect(() => {
    (async () => {
      setIsLoading(true);
      const res = await getSubscriptions(page, pageSize);
      if (res?.subs) {
        setSubs((prev) => (page === 1 ? res.subs : [...prev, ...res.subs]));
        setHasMore(res.hasMore);
        setSubscriptionTotal(res.totalMonthly);
      }
      const bud = await getBudget();
      if (bud?.budgets) {
        setBudgets(bud.budgets);
        setTotalBudget(bud.budgets.reduce((sum: number, b: BudgetProps) => sum + b.budget, 0));
      }
      setIsLoading(false);
    })();
  }, [page]);

  useEffect(() => {
    (async () => {
      if (!selectedMonth) return;
      const res = await getExpenses(selectedMonth.startOf("month"), selectedMonth.endOf("month"));
      if (res?.expenses) {
        setExpenses(res.expenses);
        setTotalSpent(res.expenses.reduce((sum: number, e: Expense) => sum + e.amount, 0));
      }
    })();
  }, [selectedMonth]);

  // Derived Logic (Tuition vs Standard)
  const standardExpenses = expenses.filter(e => e.category !== 'Tuition');
  const tuitionExpenses = expenses.filter(e => e.category === 'Tuition');
  const standardTotalSpent = standardExpenses.reduce((sum, item) => sum + Number(item.amount), 0);
  
  const standardBudgets = budgets.filter(b => b.category !== 'Tuition');
  const standardTotalBudget = standardBudgets.reduce((sum, item) => sum + Number(item.budget), 0);
  const budgetRemaining = standardTotalBudget - standardTotalSpent;
  const percentUsed = standardTotalBudget > 0 ? Math.min(standardTotalSpent / standardTotalBudget, 1) : 0;

  const tuitionBudgetObj = budgets.find(b => b.category === 'Tuition');
  const tuitionBudgetAmount = tuitionBudgetObj ? Number(tuitionBudgetObj.budget) : 0;
  const totalTuitionPaid = tuitionExpenses.filter(e => e.isPaid).reduce((sum, item) => sum + Number(item.amount), 0);
  const tuitionUnpaid = tuitionExpenses.filter(e => !e.isPaid).reduce((sum, item) => sum + Number(item.amount), 0);

  return (
    <>
      {!isVerified && (
        <div className="bg-yellow-300 border-b-4 border-gray-800 p-3 flex items-center justify-center gap-3">
          <MailWarning className="w-5 h-5 text-gray-800" />
          <span className="text-gray-800 font-bold text-sm">Please verify your email address.</span>
          <button onClick={handleResend} disabled={isResending} className="bg-gray-800 text-white px-3 py-1 font-bold text-xs">
            {resendText}
          </button>
        </div>
      )}

      <div className="min-h-screen bg-gray-100">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <Overview 
            totalSpent={totalSpent} 
            totalBudget={totalBudget} 
            totalTransactions={expenses.length}
            selectedMonth={selectedMonth}
            setSelectedMonth={setSelectedMonth}
          />
          {budgetRemaining < 0 && (
            <div className="mb-8 bg-white border-4 border-gray-800 p-5 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex items-center gap-3">
              <AlertTriangle className="text-red-600" />
              <span className="font-bold text-red-700">Standard budget exceeded by ${Math.abs(budgetRemaining).toFixed(2)}</span>
            </div>
          )}

          <div className={`grid grid-cols-1 ${profileType.includes('Student') ? 'lg:grid-cols-3' : 'lg:grid-cols-2'} gap-8 mb-8`}>
            <DataInsights />
            <div className="bg-white border-4 border-gray-800 p-6 flex flex-col shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2"><CreditCard /> Subscriptions</h2>
              <div className="space-y-3 max-h-[500px] overflow-y-auto" onScroll={handleScroll}>
                {subs.map((s, i) => (
                  <div key={i} className="border-2 border-gray-800 p-4 flex justify-between items-center">
                    <div><div className="font-bold">{s.name}</div><div className="text-xs text-gray-500 uppercase">{s.billingCycle}</div></div>
                    <div className="font-bold">${Number(s.amount).toFixed(2)}</div>
                  </div>
                ))}
              </div>
            </div>
            {profileType.includes('Student') && (
              <div className="bg-white border-4 border-gray-800 p-6 flex flex-col shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><GraduationCap /> Tuition Tracker</h2>
                <div className="border-2 border-gray-800 p-5 bg-blue-50 flex-grow">
                   <div className="text-2xl font-black">${tuitionBudgetAmount.toFixed(2)}</div>
                   <div className="w-full h-3 bg-white border-2 border-gray-800 my-4">
                      <div className="h-full bg-blue-600" style={{ width: `${(totalTuitionPaid/tuitionBudgetAmount)*100}%` }} />
                   </div>
                   <div className="flex justify-between text-sm font-bold">
                      <span>Paid: ${totalTuitionPaid}</span>
                      <span>Unpaid: ${tuitionUnpaid}</span>
                   </div>
                </div>
              </div>
            )}
          </div>

          <AnomalyDetetion />
          <div className="flex gap-4 justify-center mt-12">
            <button onClick={() => handleSelect("/expenses")} className="border-4 border-gray-800 bg-gray-800 text-white px-8 py-4 font-bold shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              + ADD EXPENSE
            </button>
            <button onClick={() => handleSelect("/subscription")} className="border-4 border-gray-800 bg-white text-gray-800 px-8 py-4 font-bold shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              SUBSCRIPTIONS
            </button>
          </div>
        </div>
      </div>
    </>
  );
}