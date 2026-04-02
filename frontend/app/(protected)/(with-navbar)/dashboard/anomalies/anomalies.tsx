"use client";
import { useEffect, useState } from "react";
import { AlertOctagon, ArrowRight } from "lucide-react";
import { getAnomalousExpense } from "@/api/api";

interface OutlierData {
  id: string;
  name: string;
  amount: number;
  category: string;
  zScore: string;
  categoryAverage: string;
}

export default function AnomalyDetection() {
  const [outlier, setOutlier] = useState<OutlierData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInsight = async () => {
      try {
        const res = await getAnomalousExpense();
        if (res.outlier) {
          setOutlier(res.outlier);
        }
      } catch (err) {
        console.error("Failed to fetch abnormal expense", err);
      } finally {
        setLoading(false);
      }
    };
    fetchInsight();
  }, []);

  if (loading || !outlier) return null;

  const avg = parseFloat(outlier.categoryAverage);
  const actual = outlier.amount;
  const percentIncrease = Math.round(((actual - avg) / avg) * 100);

  return (
    <div className="mb-8">
      <div className="bg-white border-4 border-gray-800 p-6 flex flex-col h-full">
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-red-100 p-2 border-2 border-red-800">
            <AlertOctagon className="w-6 h-6 text-red-800" />
          </div>
          <h2 className="text-lg font-bold text-gray-800">Spending Insight</h2>
        </div>

        <div className="flex-grow">
          <p className="text-gray-600 text-sm mb-4">
            We noticed an unusual transaction in{" "}
            <span className="font-bold text-gray-800">{outlier.category}</span>.
          </p>

          <div className="border-2 border-gray-800 p-4 bg-gray-50 mb-4">
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs font-bold uppercase tracking-widest text-gray-400">
                Transaction
              </span>
              <span className="bg-red-800 text-white text-[10px] px-2 py-0.5 font-bold uppercase">
                {percentIncrease}% Increase
              </span>
            </div>
            <div className="text-xl font-black text-gray-800 mb-1">
              {outlier.name}
            </div>
            <div className="text-2xl font-bold text-red-600">
              ${outlier.amount.toFixed(2)}
            </div>
          </div>

          <div className="flex items-center gap-4 text-sm">
            <div className="flex flex-col">
              <span className="text-gray-400 text-xs uppercase font-bold">
                Usual Avg
              </span>
              <span className="text-gray-800 font-bold">
                ${outlier.categoryAverage}
              </span>
            </div>
            <ArrowRight className="text-gray-300 w-4 h-4" />
            <div className="flex flex-col">
              <span className="text-gray-400 text-xs uppercase font-bold">
                This Time
              </span>
              <span className="text-red-600 font-bold">
                ${outlier.amount.toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
