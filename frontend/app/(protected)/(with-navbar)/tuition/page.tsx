"use client";
import { useState, useEffect } from "react";
import { GraduationCap, BookOpen, Receipt } from "lucide-react";
import { getExpenses } from "@/api/api"; 
import { Expense } from "../../../types/types"; 
import dayjs from "dayjs";

export default function TuitionPage() {
  const [tuitionExpenses, setTuitionExpenses] = useState<Expense[]>([]);
  const [totalTuition, setTotalTuition] = useState(0);

  useEffect(() => {
    (async () => {
      try {
        const res = await getExpenses();
        if (res?.expenses) {
          const filtered = res.expenses.filter((e: Expense) => e.category === 'Tuition');
          setTuitionExpenses(filtered);
          
          const total = filtered.reduce((sum: number, item: Expense) => sum + item.amount, 0);
          setTotalTuition(total);
        }
      } catch (error) {
        console.error("Failed to fetch tuition expenses", error);
      }
    })();
  }, []);

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-7xl mx-auto px-6 py-8">
        
        <h1 className="text-3xl font-bold text-gray-800 mb-8 flex items-center gap-3">
          <GraduationCap className="w-8 h-8" />
          Tuition & Education Management
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          <div className="lg:col-span-1 space-y-8">
            <div className="bg-white border-4 border-gray-800 p-6">
              <h2 className="text-lg text-gray-800 mb-4 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-gray-500" />
                Current Semester
              </h2>
              <div className="border-2 border-gray-400 p-4 bg-blue-50">
                <div className="text-sm text-gray-600 mb-1">Total Education Spent</div>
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
                  No education expenses tracked yet. Add an expense and categorize it as "Tuition" to see it here.
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}