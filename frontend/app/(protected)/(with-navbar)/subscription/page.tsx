"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { Plus, X } from "lucide-react";
import { Expense } from "../../types/types";
import { getSubscriptions, deleteExpense } from "../../../api/api";
import {
  Button,
  Dialog,
  DialogContent,
  DialogContentText,
  DialogActions,
} from "@mui/material";
import dayjs from "dayjs";

export default function Subscription() {
  const router = useRouter();
  const [subs, setSubs] = useState<Expense[]>([]);
  const [subscriptionTotal, setSubscriptionTotal] = useState(0);
  const [update, setUpdate] = useState(0);
  const [message, setMessage] = useState(0);
  const [mesDialog, setMesDialog] = useState(false);

  const handleSelect = (path: string) => {
    router.push(path);
  };

  const totalMonthly = subs.reduce((sum, sub) => sum + sub.amount, 0);

  const handleCloseMes = async function () {
    setMesDialog(false);
  };

  const handleDelete = async function (id: number) {
    try {
      const del = await deleteExpense(id);
      if (del) {
        setUpdate((prevUpdate) => prevUpdate + 1);
        setMessage("Successfully deleted expense!");
      } else {
        setMessage("Could not delete expense.");
      }
      setMesDialog(true);
    } catch (err: any) {
      console.log(err);

      if (err.message) {
        setMessage(err.message);
      } else if (err?.errors) {
        setMessage(err.errors[0]?.msg);
      } else {
        setMessage("An unexpected error occurred.");
      }
      setMesDialog(true);
    }
  };

  useEffect(() => {
    (async () => {
      const res = await getSubscriptions();
      if (res?.subs) {
        setSubs(res.subs);
        const total = res.subs.reduce(
          (sum: number, sub: Expense) => sum + Number(sub.amount),
          0,
        );
        setSubscriptionTotal(total);
      }
    })();
  }, [update]);

  return (
    <>
      <Dialog
        open={mesDialog}
        onClose={handleCloseMes}
        PaperProps={{
          sx: {
            backgroundColor: "#FFFFFF",
            border: "2px solid #222d3a",
            color: "#000000",
          },
        }}
      >
        <DialogContent>
          <DialogContentText>{message}</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseMes}>Close</Button>
        </DialogActions>
      </Dialog>
      <div className="min-h-screen bg-gray-100">
        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="bg-white border-4 border-gray-800 p-8">
            <div className="flex justify-between items-center mb-8">
              <h1 className="text-2xl text-gray-800">Your Subscriptions</h1>
              <button
                className="flex items-center gap-2 border-2 border-gray-800 bg-gray-800 text-white px-6 py-3 hover:bg-gray-700"
                onClick={() => handleSelect("/expenses")}
              >
                <Plus className="w-5 h-5" />
                ADD SUBSCRIPTION
              </button>
            </div>

            {/* Summary Box */}
            <div className="border-2 border-gray-400 p-6 mb-8 bg-gray-50">
              <div className="grid grid-cols-3 gap-6">
                <div>
                  <div className="text-sm text-gray-500 mb-1">
                    Total Subscriptions
                  </div>
                  <div className="text-2xl text-gray-800">{subs.length}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-500 mb-1">Monthly Cost</div>
                  <div className="text-2xl text-gray-800">
                    ${totalMonthly.toFixed(2)}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-500 mb-1">Annual Cost</div>
                  <div className="text-2xl text-gray-800">
                    ${(totalMonthly * 12).toFixed(2)}
                  </div>
                </div>
              </div>
            </div>

            {/* Subscriptions List */}
            <div className="space-y-4">
              {subs.map((subscription) => (
                <div
                  key={subscription.id}
                  className="border-2 border-gray-400 p-4 flex items-center justify-between hover:border-gray-800 transition-colors"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-4">
                      <div>
                        <div className="text-gray-800">{subscription.name}</div>
                        <div className="text-sm text-gray-500">
                          {subscription.cycle} • Next billing:{" "}
                          {dayjs(subscription.date)
                            .add(1, "month")
                            .format("MMMM D, YYYY")}
                          {subscription.nextBilling}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-6">
                    <div className="text-xl text-gray-800">
                      ${subscription.amount.toFixed(2)}
                    </div>
                    <button
                      className="border-2 border-gray-400 p-2 hover:border-gray-800 hover:bg-gray-100"
                      onClick={() => handleDelete(subscription.id)}
                    >
                      <X className="w-5 h-5 text-gray-600" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Footer Note */}
            <div className="mt-8 text-center text-sm text-gray-500">
              Tip: Cancel unused subscriptions to save money
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
