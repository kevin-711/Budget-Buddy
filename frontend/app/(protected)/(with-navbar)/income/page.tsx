"use client";

import React, { useState, useEffect } from "react";
import { getIncome, addIncome, deleteIncome } from "@/api/api";
import { IncomeProps } from "../../../types/types";
import { DollarSign, Plus, Calendar, X, TrendingUp, History } from "lucide-react";
import { motion } from "framer-motion";
import {
  Button,
  Dialog,
  DialogContent,
  DialogContentText,
  DialogActions,
  Pagination,
  Typography
} from "@mui/material";
import { styled } from "@mui/material/styles";

const Title = styled(Typography)(({ theme }) => ({
  ...theme.typography.h2,
}));

const SecondaryButton = styled(Button)({
  backgroundColor: "#ffffff",
  color: "#000000",
  border: "2px solid #000000",
  borderRadius: "0px",
  padding: "12px 24px",
  fontWeight: "bold",
  flex: 1,
  boxShadow: "4px 4px 0px rgba(0,0,0,1)",
  transition: "all 0.1s ease-in-out",
  "&:hover": {
    backgroundColor: "#f5f5f5",
    transform: "translate(2px, 2px)",
    boxShadow: "2px 2px 0px rgba(0,0,0,1)",
  },
  "&:active": {
    transform: "translate(4px, 4px)",
    boxShadow: "0px 0px 0px rgba(0,0,0,1)",
  },
});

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
      if (cycle === "weekly") return "Weekly";
      if (cycle === "biweekly") return "Bi-weekly";
      if (cycle === "monthly") return "Monthly";
      if (cycle === "yearly") return "Yearly";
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
            border: "4px solid #000000",
            color: "#000000",
            borderRadius: "0px",
            boxShadow: "8px 8px 0px rgba(0,0,0,1)",
          },
        }}
      >
        <DialogContent sx={{ p: 4 }}>
          <DialogContentText sx={{ color: "#000", fontWeight: 600, fontSize: "1.1rem" }}>
            {message}
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 0 }}>
          <SecondaryButton onClick={handleCloseMes}>CLOSE</SecondaryButton>
        </DialogActions>
      </Dialog>

      <div className="min-h-screen bg-gray-50 font-sans pb-20">
        <div className="max-w-5xl mx-auto px-6 py-12">
          
          {/* Header Section */}
          <div className="mb-10" >
            <Title>Income</Title>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-black text-white border-4 border-black p-8 mb-12 shadow-[8px_8px_0px_rgba(200,200,200,1)]"
          >
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div>
                <div className="text-sm text-gray-400 font-bold tracking-widest uppercase mb-2 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" /> Total Income
                </div>
                <div className="text-6xl font-light tracking-tighter">
                  ${Number(totalIncome).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Add Income Form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white border-4 border-black p-8 mb-12 shadow-[8px_8px_0px_rgba(0,0,0,1)]"
          >
            <div className="flex items-center gap-3 mb-8 pb-4 border-b-4 border-black">
              <Plus className="w-8 h-8 text-black" />
              <h3 className="text-3xl font-black text-black uppercase tracking-tight">
                Add Entry
              </h3>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-black text-black uppercase tracking-wider mb-2">
                    Amount ($)
                  </label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="number"
                      step="0.01"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      required
                      className="w-full pl-10 pr-4 py-3 bg-white border-2 border-black focus:border-4 focus:ring-0 transition-all outline-none font-bold"
                      placeholder="0.00"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-black text-black uppercase tracking-wider mb-2">
                    Source Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="w-full px-4 py-3 bg-white border-2 border-black focus:border-4 focus:ring-0 transition-all outline-none font-bold"
                    placeholder="e.g. Salary, Freelance"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-black text-black uppercase tracking-wider mb-2">
                  Date
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                    className="w-full pl-10 pr-4 py-3 bg-white border-2 border-black focus:border-4 focus:ring-0 transition-all outline-none font-bold"
                  />
                </div>
              </div>

              <div className="flex flex-col md:flex-row items-start md:items-center justify-between p-4 bg-gray-100 border-2 border-black gap-4">
                <label className="flex items-center gap-3 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={isRecurring}
                    onChange={(e) => setIsRecurring(e.target.checked)}
                    className="w-6 h-6 border-2 border-black text-black focus:ring-black cursor-pointer rounded-none"
                  />
                  <span className="text-black font-black uppercase tracking-wider text-sm">
                    Recurring Income
                  </span>
                </label>

                {isRecurring && (
                  <motion.select
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    value={frequency}
                    onChange={(e) => setFrequency(e.target.value)}
                    className="px-4 py-2 bg-white border-2 border-black font-bold outline-none cursor-pointer hover:bg-gray-50 focus:border-4"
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
                className="w-full bg-black text-white py-4 font-black uppercase tracking-widest border-2 border-black hover:-translate-y-1 hover:shadow-[4px_4px_0px_rgba(0,0,0,1)] active:translate-y-0 active:shadow-none transition-all"
              >
                CONFIRM INCOME
              </button>
            </form>
          </motion.div>

          {/* History Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white border-4 border-black p-8 shadow-[8px_8px_0px_rgba(0,0,0,1)]"
          >
            <div className="flex items-center gap-2 mb-8">
              <History className="w-6 h-6 text-black" />
              <h3 className="text-2xl font-black text-black uppercase tracking-tight">
                Recent
              </h3>
            </div>

            {incomes.length === 0 ? (
              <div className="text-center py-16 border-4 border-dashed border-gray-300 bg-gray-50">
                <p className="text-gray-400 font-black uppercase tracking-widest text-xl">No Records Found</p>
              </div>
            ) : (
              <div className="space-y-4">
                {incomes.map((inc, index) => (
                  <motion.div
                    key={inc.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="flex flex-col md:flex-row justify-between items-start md:items-center p-4 border-2 border-black bg-white hover:-translate-y-1 hover:shadow-[4px_4px_0px_rgba(0,0,0,1)] transition-all gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <div>
                        <p className="font-black text-lg text-black uppercase tracking-tight">
                          {inc.name}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 mt-1">
                          <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">
                            {new Date(inc.date).toLocaleDateString()}
                          </span>
                          {inc.isRecurring && (
                            <span className="bg-black text-white px-2 py-0.5 text-xs font-black uppercase tracking-wider">
                              {displayCycle(inc.frequency)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-6 w-full md:w-auto justify-between md:justify-end">
                      <div className="text-right">
                        <p className="text-2xl font-black text-black">
                          +${Number(inc.amount).toFixed(2)}
                        </p>
                      </div>
                      <button
                        onClick={() => handleDelete(inc.id)}
                        className="p-2 border-2 border-black bg-white text-gray-400 hover:text-white hover:bg-red-600 hover:border-red-600 transition-colors"
                        aria-label="Delete income"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center mt-12 border-t-4 border-black pt-8">
              <Pagination
                count={totalPages}
                page={page}
                onChange={handlePageChange}
                shape="rounded"
                sx={{
                  "& .MuiPaginationItem-root": {
                    color: "#000",
                    fontWeight: "bold",
                    border: "2px solid transparent",
                    borderRadius: "0px",
                  },
                  "& .MuiPaginationItem-root:hover": {
                    backgroundColor: "#f3f4f6",
                    border: "2px solid #000",
                  },
                  "& .MuiPaginationItem-root.Mui-selected": {
                    backgroundColor: "#000",
                    color: "#fff",
                    border: "2px solid #000",
                    boxShadow: "2px 2px 0px rgba(0,0,0,1)",
                    "&:hover": {
                      backgroundColor: "#222",
                    },
                  },
                }}
              />
            </div>
          )}
        </div>
      </div>
    </>
  );
}