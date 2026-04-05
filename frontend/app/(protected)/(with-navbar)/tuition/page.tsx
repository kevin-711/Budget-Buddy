"use client";
import { useState, useEffect } from "react";
import { GraduationCap, BookOpen, Receipt, Landmark, Calculator, TrendingDown, Plus } from "lucide-react";
import { getExpenses, getDebtAdvisory, addIncome } from "@/api/api"; // 引入 addIncome
import { Expense, AdvisorySummary } from "../../../types/types"; 
import dayjs from "dayjs";

export default function TuitionPage() {
  const [activeTab, setActiveTab] = useState<'tuition' | 'osap'>('tuition');
  
  const [tuitionExpenses, setTuitionExpenses] = useState<Expense[]>([]);
  const [totalTuition, setTotalTuition] = useState(0);
  const [advisoryData, setAdvisoryData] = useState<AdvisorySummary | null>(null);

  const [amount, setAmount] = useState("");
  const [fundType, setFundType] = useState<"Loan" | "Grant">("Loan");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const refreshData = async () => {
    try {
      const expenseRes = await getExpenses();
      if (expenseRes?.expenses) {
        const filtered = expenseRes.expenses.filter((e: Expense) => e.category === 'Tuition');
        setTuitionExpenses(filtered);
        const total = filtered.reduce((sum: number, item: Expense) => sum + Number(item.amount), 0);
        setTotalTuition(total);
      }

      const advisoryRes = await getDebtAdvisory();
      if (advisoryRes?.success) {
        setAdvisoryData(advisoryRes.data);
      }
    } catch (error) {
      console.error("Failed to fetch data", error);
    }
  };

  useEffect(() => {
    refreshData();
  }, []);

  const handleAddOSAP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || isNaN(Number(amount))) return;

    setIsSubmitting(true);
    try {
      // 关键：使用约定好的命名前缀
      const prefix = fundType === "Loan" ? "[OSAP-Loan]" : "[OSAP-Grant]";
      const fundName = `${prefix} ${dayjs().format('YYYY')} Funding`;
      
      await addIncome(
        Number(amount),
        fundName,
        dayjs().format('YYYY-MM-DD'),
        false
      );
      
      setAmount("");
      await refreshData();
    } catch (err) {
      console.error("Failed to add OSAP data", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-7xl mx-auto px-6 py-8">
        
        <h1 className="text-3xl font-bold text-gray-800 mb-8 flex items-center gap-3">
          <GraduationCap className="w-8 h-8" />
          Tuition & Education Management
        </h1>

        <div className="flex space-x-4 mb-8">
          <button
            onClick={() => setActiveTab('tuition')}
            className={`px-6 py-3 font-bold border-4 border-gray-800 transition-colors ${
              activeTab === 'tuition' ? 'bg-gray-800 text-white' : 'bg-white text-gray-800 hover:bg-gray-200'
            }`}
          >
            Current Semester
          </button>
          <button
            onClick={() => setActiveTab('osap')}
            className={`px-6 py-3 font-bold border-4 border-gray-800 transition-colors ${
              activeTab === 'osap' ? 'bg-gray-800 text-white' : 'bg-white text-gray-800 hover:bg-gray-200'
            }`}
          >
            OSAP & Repayment
          </button>
        </div>

        {activeTab === 'tuition' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1 space-y-8">
              <div className="bg-white border-4 border-gray-800 p-6">
                <h2 className="text-lg text-gray-800 mb-4 flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-gray-500" />
                  Total Education Spent
                </h2>
                <div className="border-2 border-gray-400 p-4 bg-blue-50">
                  <div className="text-4xl font-bold text-gray-800">${totalTuition.toFixed(2)}</div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-2">
              <div className="bg-white border-4 border-gray-800 p-6">
                <h2 className="text-lg text-gray-800 mb-4 flex items-center gap-2">
                  <Receipt className="w-5 h-5 text-gray-500" />
                  Education Transactions
                </h2>
                
                {tuitionExpenses.length > 0 ? (
                  <div className="space-y-4">
                    {tuitionExpenses.map((expense) => (
                      <div key={expense.id} className="border-2 border-gray-400 p-4 flex justify-between items-center hover:bg-gray-50 transition-colors">
                        <div>
                          <div className="font-bold text-gray-800 text-lg">{expense.name}</div>
                          <div className="text-sm text-gray-500">{dayjs(expense.date).format('MMMM DD, YYYY')}</div>
                        </div>
                        <div className="text-xl font-bold text-gray-800">
                          ${Number(expense.amount).toFixed(2)}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="border-2 border-dashed border-gray-400 p-8 text-center text-gray-500">
                    No education expenses tracked yet.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'osap' && advisoryData && (
          <div className="space-y-8">
            <div className="bg-white border-4 border-gray-800 p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Plus className="w-6 h-6" />
                Record OSAP Funding
              </h2>
              <form onSubmit={handleAddOSAP} className="flex flex-col md:flex-row gap-4 items-end">
                <div className="flex-1 w-full">
                  <label className="block text-sm font-bold text-gray-600 mb-1">Amount ($)</label>
                  <input 
                    type="number" 
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="5000"
                    className="w-full border-2 border-gray-400 p-2 focus:border-gray-800 outline-none"
                    required
                  />
                </div>
                <div className="w-full md:w-48">
                  <label className="block text-sm font-bold text-gray-600 mb-1">Type</label>
                  <select 
                    value={fundType}
                    onChange={(e) => setFundType(e.target.value as any)}
                    className="w-full border-2 border-gray-400 p-2 focus:border-gray-800 outline-none font-bold"
                  >
                    <option value="Loan">OSAP Loan</option>
                    <option value="Grant">OSAP Grant</option>
                  </select>
                </div>
                <button 
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-gray-800 text-white font-bold px-8 py-2.5 hover:bg-gray-700 transition-colors disabled:bg-gray-400 min-w-[140px]"
                >
                  {isSubmitting ? "Adding..." : "Add Funding"}
                </button>
              </form>
            </div>

            <div className="bg-white border-4 border-gray-800 p-6 mb-8 mt-8">
              <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                <Calculator className="w-6 h-6" />
                Student Debt Overview: Owed vs. Funding
              </h2>

              <div className="space-y-6">
                <div className="relative h-12 bg-gray-200 border-2 border-gray-800 flex overflow-hidden w-full">
                  {advisoryData.tuitionBudget > 0 && (
                    <div
                      className="bg-blue-500 h-full flex items-center justify-center text-white text-xs font-bold border-r-2 border-gray-800 transition-all"
                      style={{ width: `${(advisoryData.tuitionBudget / Math.max(advisoryData.totalTuition, 1)) * 100}%` }}
                    >BUDGET</div>
                  )}
                  {(advisoryData.totalLoan + advisoryData.totalGrant) > 0 && (
                    <div
                      className="bg-green-500 h-full flex items-center justify-center text-white text-xs font-bold border-r-2 border-gray-800 transition-all"
                      style={{ width: `${((advisoryData.totalLoan + advisoryData.totalGrant) / Math.max(advisoryData.totalTuition, 1)) * 100}%` }}
                    >OSAP FUNDING</div>
                  )}
                  {advisoryData.fundingDelta > 0 && (
                    <div className="bg-red-400 h-full flex-1 flex items-center justify-center text-white text-xs font-bold">
                      GAP (${advisoryData.fundingDelta.toFixed(0)})
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                  <div className="border-2 border-gray-200 p-3">
                    <div className="text-xs font-bold text-gray-500 uppercase">Total Tuition</div>
                    <div className="text-xl font-black text-gray-800">${advisoryData.totalTuition.toFixed(2)}</div>
                  </div>
                  <div className="border-2 border-gray-200 p-3">
                    <div className="text-xs font-bold text-gray-500 uppercase">Tuition Budget</div>
                    <div className="text-xl font-black text-blue-600">${(advisoryData.tuitionBudget || 0).toFixed(2)}</div>
                  </div>
                  <div className="border-2 border-gray-200 p-3">
                    <div className="text-xs font-bold text-gray-500 uppercase">OSAP Funding</div>
                    <div className="text-xl font-black text-green-600">${(advisoryData.totalLoan + advisoryData.totalGrant).toFixed(2)}</div>
                  </div>
                  <div className={`border-2 border-gray-800 p-3 ${advisoryData.fundingDelta > 0 ? 'bg-red-50' : 'bg-green-50'}`}>
                    <div className="text-xs font-bold text-gray-800 uppercase">
                      {advisoryData.fundingDelta > 0 ? 'Funding Gap' : 'Surplus'}
                    </div>
                    <div className="text-xl font-black text-gray-800">${Math.abs(advisoryData.fundingDelta).toFixed(2)}</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white border-4 border-gray-800 p-6">
                <div className="text-sm font-bold text-gray-500 mb-2 flex items-center gap-2">
                  <Landmark className="w-4 h-4" /> Government Debt
                </div>
                <div className="text-3xl font-bold text-red-600">${advisoryData.totalLoan.toFixed(2)}</div>
                <div className="text-sm text-gray-500 mt-2">OSAP Loans to be repaid</div>
              </div>
              
              <div className="bg-white border-4 border-gray-800 p-6">
                <div className="text-sm font-bold text-gray-500 mb-2 flex items-center gap-2">
                  <BookOpen className="w-4 h-4" /> Free Money (Grants)
                </div>
                <div className="text-3xl font-bold text-green-600">${advisoryData.totalGrant.toFixed(2)}</div>
                <div className="text-sm text-gray-500 mt-2">Does not need to be repaid</div>
              </div>

              <div className={`border-4 border-gray-800 p-6 ${advisoryData.fundingDelta > 0 ? 'bg-orange-50' : 'bg-green-50'}`}>
                <div className="text-sm font-bold text-gray-800 mb-2 flex items-center gap-2">
                  <Calculator className="w-4 h-4" /> Funding Delta
                </div>
                <div className="text-3xl font-bold text-gray-800">${Math.abs(advisoryData.fundingDelta).toFixed(2)}</div>
                <div className="text-sm text-gray-800 mt-2 font-medium">
                  {advisoryData.fundingDelta > 0 
                    ? "Out of pocket needed for tuition" 
                    : "Excess funding remaining"}
                </div>
              </div>
            </div>

            <div className="bg-white border-4 border-gray-800 p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                <TrendingDown className="w-6 h-6" />
                Repayment Advisory Engine
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="border-2 border-gray-400 p-6">
                  <h3 className="text-lg font-bold text-gray-800 mb-4 border-b-2 border-gray-200 pb-2">
                    Standard Plan (9.5 Years)
                  </h3>
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Monthly Payment:</span>
                      <span className="font-bold">${advisoryData.scenarios.standard.monthlyPayment.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Total Interest Paid:</span>
                      <span className="font-bold text-red-500">${advisoryData.scenarios.standard.totalInterest.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                <div className="border-2 border-gray-800 bg-gray-50 p-6 relative">
                  <div className="absolute top-0 right-0 bg-gray-800 text-white text-xs font-bold px-3 py-1 -mt-3 mr-4">
                    RECOMMENDED
                  </div>
                  <h3 className="text-lg font-bold text-gray-800 mb-4 border-b-2 border-gray-200 pb-2">
                    Aggressive Plan (+20% Monthly)
                  </h3>
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Monthly Payment:</span>
                      <span className="font-bold">${advisoryData.scenarios.aggressive.monthlyPayment.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">New Timeline:</span>
                      <span className="font-bold text-green-600">{Math.floor(advisoryData.scenarios.aggressive.months / 12)} Yrs {(advisoryData.scenarios.aggressive.months % 12).toFixed(0)} Mos</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-dashed border-gray-300">
                      <span className="text-gray-600 font-bold">Interest Saved:</span>
                      <span className="font-bold text-green-600">
                        ${(advisoryData.scenarios.standard.totalInterest - advisoryData.scenarios.aggressive.totalInterest).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}