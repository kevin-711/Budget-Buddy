"use client";

import React, { useState, useEffect } from "react";
import { getIncome, addIncome, deleteIncome } from "@/api/api";
import { IncomeProps } from "../../../types/types";
import { DollarSign, Plus, Calendar, X } from "lucide-react";
import { motion } from "motion/react";
import {
  Button,
  Dialog,
  DialogContent,
  DialogContentText,
  DialogActions,
  Pagination,
} from "@mui/material";

export default function Income() {
  const [incomes, setIncomes] = useState<IncomeProps[]>([]);
  const [totalIncome, setTotalIncome] = useState<number>(0);
  const [amount, setAmount] = useState<string>("");
  const [name, setName] = useState<string>("");
  const [date, setDate] = useState<string>(
    new Date().toISOString().split("T")[0],
  );
  const [isRecurring, setIsRecurring] = useState<boolean>(false);
  const [frequency, setFrequency] = useState<string>("monthly");
  const [update, setUpdate] = useState(0);
  const [message, setMessage] = useState("");
  const [mesDialog, setMesDialog] = useState(false);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const itemsPerPage = 5;

  const displayCycle = function (cycle: string | undefined) {
    if (cycle) {
      if (cycle == "weekly") return "Weekly";
      if (cycle == "biweekly") return "Bi-weekly";
      if (cycle == "monthly") return "Monthly";
      if (cycle == "yearly") return "Yearly";
    }
  };

  const handleCloseMes = async function () {
    setMesDialog(false);
  };

  const handlePageChange = (
    event: React.ChangeEvent<unknown>,
    value: number,
  ) => {
    setPage(value);
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        const response = await getIncome(null, null, page, itemsPerPage);
        if (response) {
          setIncomes(response.incomes);
          setTotalIncome(Number(response.totalIncome) || 0);
          setTotalPages(response.totalPages || 1);
        }
      } catch (error) {
        console.error("Error fetching income:", error);
      }
    };

    loadData();
  }, [update, page]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Sending 'once' or similar for non-recurring helps avoid backend validation 'missing' errors
      await addIncome(
        Number(amount),
        name,
        date,
        isRecurring,
        isRecurring ? frequency : "once",
      );
      setPage(1);
      setAmount("");
      setName("");
      setIsRecurring(false);
      setUpdate((prev) => prev + 1);
      setMessage("Successfully added income!");
      setMesDialog(true);
    } catch (error: any) {
      setMessage(error?.message || "Failed to add income.");
      setMesDialog(true);
      console.error("Error adding income:", error);
    }
  };

  const handleDelete = async function (id: number) {
    try {
      const del = await deleteIncome(String(id));
      if (del) {
        setUpdate((prevUpdate) => prevUpdate + 1);
        setMessage("Successfully deleted income!");
      } else {
        setMessage("Could not delete income.");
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

  return (
    <>
      <Dialog
        open={mesDialog}
        onClose={handleCloseMes}
        PaperProps={{
          sx: {
            backgroundColor: "#FFFFFF",
            border: "3px solid #000000",
            color: "#000000",
            borderRadius: 0,
            boxShadow: "8px 8px 0px rgba(0,0,0,1)",
          },
        }}
      >
        <DialogContent sx={{ padding: "32px", minWidth: "320px" }}>
          <DialogContentText sx={{ color: "#000000", fontSize: "16px" }}>
            {message}
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ padding: "0 32px 24px 32px" }}>
          <Button
            onClick={handleCloseMes}
            sx={{
              backgroundColor: "#000000",
              color: "#ffffff",
              padding: "10px 24px",
              borderRadius: 0,
              "&:hover": {
                backgroundColor: "#333333",
              },
            }}
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>
      <div className="min-h-screen p-6 bg-gray-50">
        <div className="max-w-4xl mx-auto">
          {/* Total Income Card - Adjusted to Slate/Black Gradient */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative overflow-hidden bg-gradient-to-br from-gray-800 via-gray-900 to-black rounded-2xl p-8 mb-8 shadow-2xl"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-32 -mt-32 blur-3xl"></div>
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-3">
                <DollarSign className="w-6 h-6 text-gray-400" />
                <h2 className="text-gray-400 text-lg font-medium">
                  Total Income
                </h2>
              </div>
              <div className="flex items-baseline gap-2">
                <h1 className="text-6xl font-light text-white">
                  $
                  {Number(totalIncome).toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                  })}
                </h1>
              </div>
            </div>
          </motion.div>

          {/* Add Income Form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl shadow-sm p-8 mb-8 border border-gray-200"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-gray-100 rounded-lg">
                <Plus className="w-5 h-5 text-gray-900" />
              </div>
              <h3 className="text-2xl font-semibold text-gray-800">
                Add Entry
              </h3>
            </div>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-2">
                    Amount
                  </label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="number"
                      step="0.01"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      required
                      className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-black focus:border-transparent transition-all outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-2">
                    Source Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-black focus:border-transparent transition-all outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-600 mb-2">
                  Date
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                    className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-black transition-all outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100">
                <label className="flex items-center gap-3 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={isRecurring}
                    onChange={(e) => setIsRecurring(e.target.checked)}
                    className="w-5 h-5 rounded border-gray-300 text-black focus:ring-black cursor-pointer"
                  />
                  <span className="text-gray-700 font-medium">
                    Recurring Income
                  </span>
                </label>

                {isRecurring && (
                  <motion.select
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    value={frequency}
                    onChange={(e) => setFrequency(e.target.value)}
                    className="px-3 py-1 bg-white border border-gray-200 rounded-lg focus:ring-1 focus:ring-black outline-none text-sm"
                  >
                    <option value="weekly">Weekly</option>
                    <option value="biweekly">Bi-weekly</option>
                    <option value="monthly">Monthly</option>
                    <option value="yearly">Yearly</option>
                  </motion.select>
                )}
              </div>

              <button
                type="submit"
                className="w-full bg-black hover:bg-gray-800 text-white py-4 cursor-pointer rounded-xl font-bold shadow-lg transition-all duration-300 transform active:scale-[0.98] flex items-center justify-center gap-2"
              >
                Confirm Income
              </button>
            </form>
          </motion.div>

          {/* History Section */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-white rounded-2xl shadow-sm p-8 border border-gray-200"
          >
            <h3 className="text-xl font-bold text-gray-900 mb-6">
              Recent Transactions
            </h3>
            {incomes.length === 0 ? (
              <div className="text-center py-12 border-2 border-dashed border-gray-100 rounded-2xl">
                <p className="text-gray-400">No data available</p>
              </div>
            ) : (
              <div className="space-y-4">
                {incomes.map((inc, index) => (
                  <motion.div
                    key={inc.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="flex justify-between items-center p-4 rounded-xl hover:bg-gray-50 border border-transparent hover:border-gray-100 transition-all"
                  >
                    <div className="flex items-center gap-4">
                      <div>
                        <p className="font-semibold text-gray-900">
                          {inc.name}
                        </p>
                        <div className="flex items-center gap-2 text-xs text-gray-500 uppercase tracking-wider">
                          <span>{new Date(inc.date).toLocaleDateString()}</span>
                          {inc.isRecurring && (
                            <span className="bg-gray-100 px-2 py-0.5 rounded text-gray-600 font-bold">
                              {displayCycle(inc.frequency)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="text-right">
                        <p className="text-xl font-bold text-gray-900">
                          +${Number(inc.amount).toFixed(2)}
                        </p>
                      </div>
                      <button
                        onClick={() => handleDelete(inc.id)}
                        className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 cursor-pointer rounded-lg transition-all duration-200"
                        aria-label="Delete income"
                      >
                        <X className="w-5 h-5 text-gray-600 group-hover/btn:text-white" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
          {totalPages > 1 && (
            <Pagination
              count={totalPages}
              page={page}
              onChange={handlePageChange}
              shape="rounded"
              sx={{
                mt: 4,
                "& .MuiPaginationItem-root.Mui-selected": {
                  backgroundColor: "#222d3a",
                  color: "#fff",
                  "&:hover": {
                    backgroundColor: "#1a222c",
                  },
                },
              }}
            />
          )}
        </div>
      </div>
    </>
  );
}
