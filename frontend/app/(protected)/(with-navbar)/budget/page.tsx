"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useEffect } from "react";
import { AlertTriangle, Edit2, Trash2, Wallet, Plus, Target } from "lucide-react";
import { motion } from "framer-motion";
import {
  Stack,
  Button,
  Typography,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Select,
  FormControl,
  MenuItem
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { BudgetProps } from "../../../types/types";
import { addBudget, editBudget, getBudget, deleteBudget } from "@/api/api";
import { EXPENSE_CATEGORIES, ExpenseCategory } from "../../../types/types";

const Title = styled(Typography)(({ theme }) => ({
  ...theme.typography.h2,
}));

const DialogField = styled(TextField)({
  width: "100%",
  "& .MuiOutlinedInput-root": {
    borderRadius: "0px",
    border: "2px solid transparent",
    "& fieldset": { border: "2px solid #000" },
    "&:hover fieldset": { borderColor: "#000" },
    "&.Mui-focused fieldset": { 
      borderColor: "#000",
      borderWidth: "2px",
    },
    "&.Mui-focused": {
      boxShadow: "4px 4px 0px rgba(0,0,0,1)",
    }
  },
  "& .MuiInputLabel-root": { color: "#000", fontWeight: 700 },
  "& .MuiInputLabel-root.Mui-focused": { color: "#000" },
});

const DialogSelect = styled(Select)({
  width: "100%",
  borderRadius: "0px",
  backgroundColor: "#fff",
  "& .MuiOutlinedInput-notchedOutline": { border: "2px solid #000" },
  "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#000" },
  "&.Mui-focused .MuiOutlinedInput-notchedOutline": { 
    borderColor: "#000",
    borderWidth: "2px",
  },
  "&.Mui-focused": {
    boxShadow: "4px 4px 0px rgba(0,0,0,1)",
  }
});

const PrimaryButton = styled(Button)({
  backgroundColor: "#000000",
  color: "#ffffff",
  borderRadius: "0px",
  padding: "12px 24px",
  fontWeight: "bold",
  flex: 1,
  border: "2px solid #000",
  boxShadow: "4px 4px 0px rgba(0,0,0,1)",
  transition: "all 0.1s ease-in-out",
  "&:hover": { 
    backgroundColor: "#222",
    transform: "translate(2px, 2px)",
    boxShadow: "2px 2px 0px rgba(0,0,0,1)",
  },
  "&:active": {
    transform: "translate(4px, 4px)",
    boxShadow: "0px 0px 0px rgba(0,0,0,1)",
  }
});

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
  }
});

export default function Budget() {
  const router = useRouter();
  const [categoryValue, setCategoryValue] = useState<ExpenseCategory>("Food");
  const [budgetValue, setBudgetValue] = useState<string>("");
  const [open, setOpen] = useState(false);
  const [budgets, setBudgets] = useState<BudgetProps[]>([]);
  const [totalBudget, setTotalBudget] = useState(0);
  const [totalSpent, setTotalSpent] = useState(0);
  const [update, setUpdate] = useState(0);
  const [mesDialog, setMesDialog] = useState(false);
  const [message, setMessage] = useState("");
  const [exceed, setExceed] = useState(false);
  const [mode, setMode] = useState<"add" | "edit">("add");
  const [selectedCategory, setSelectedCategory] = useState<string>("");

  const handleClose = function () {
    setOpen(false);
  };

  const handleOpen = function () {
    setOpen(true);
  };

  const handleCloseMes = function () {
    setMesDialog(false);
  };

  const handleSelect = (path: string) => {
    router.push(path);
  };

  const openAddDialog = function () {
    setMode("add");
    setCategoryValue("Food");
    setBudgetValue("");
    setOpen(true);
  };

  const openEditDialog = function (item: BudgetProps) {
    setMode("edit");
    setSelectedCategory(item.category);
    setCategoryValue(item.category);
    setBudgetValue(String(item.budget));
    setOpen(true);
  };

  const handleSubmit = async function (e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const category = categoryValue.trim();
    const budget = Number(budgetValue);
    if (!category || Number.isNaN(budget)) {
      setMessage("Please enter a valid category and budget.");
      setMesDialog(true);
      return;
    }
    try {
      if (mode === "add") {
        const bud = await addBudget(category, budget);
        if (bud) {
          setMessage("Successfully added budget!");
          setUpdate((prevUpdate) => prevUpdate + 1);
        } else {
          setMessage("Couldn't add budget.");
        }
      }
      else {
        const bud = await editBudget(category, budget);
        if (bud) {
          setMessage("Successfully updated budget!");
          setUpdate((p) => p + 1);
        } else {
          setMessage("Couldn't update budget.");
        }
      }
      handleClose();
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
      handleClose();
      setMesDialog(true);
    }
  };

  const handleDelete = async function (deleteCategory: string) {
    try {
      await deleteBudget(deleteCategory);
      setMessage("Budget deleted successfully.");
      setUpdate((p) => p + 1);
    } catch (err: any) {
      setMessage(err?.message || "Failed to delete budget.");
    }
    finally {
      setMesDialog(true);
    }
  };

  useEffect(
    function () {
      (async () => {
        const e = await getBudget();
        if (e) {
          setBudgets(e.budgets);
          setTotalBudget(e.budgets.reduce((sum: number, item: BudgetProps) => sum + item.budget, 0));
          setTotalSpent(e.budgets.reduce((sum: number, item: BudgetProps) => sum + item.spent, 0));
          setExceed(e.budgets.some((item: BudgetProps) => item.exceeded));
        }
      })();
    },
    [update],
  );

  return (
    <>
      {/* Message Dialog */}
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

      {/* Add/Edit Dialog */}
      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="sm"
        fullWidth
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
        <DialogTitle
          sx={{
            fontWeight: "900",
            fontSize: "1.8rem",
            textTransform: "uppercase",
            borderBottom: "4px solid #000",
            p: 3,
            display: "flex",
            alignItems: "center",
            gap: 2
          }}
        >
          <Target className="w-8 h-8" />
          {mode === "add" ? "Set Budget" : "Adjust Budget"}
        </DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 3, p: 4, mt: 2 }}>
            <Stack spacing={1}>
              <Typography variant="caption" sx={{ fontWeight: 900, textTransform: "uppercase", fontSize: "0.85rem" }}>
                Category
              </Typography>
              <FormControl fullWidth required>
                <DialogSelect
                  disabled={mode === "edit"}
                  value={categoryValue}
                  onChange={(e) => setCategoryValue(e.target.value as ExpenseCategory)}
                  displayEmpty
                >
                  {EXPENSE_CATEGORIES.map((c) => (
                    <MenuItem key={c} value={c} sx={{ fontWeight: 600 }}>
                      {c}
                    </MenuItem>
                  ))}
                </DialogSelect>
              </FormControl>
            </Stack>
            <Stack spacing={1}>
              <Typography variant="caption" sx={{ fontWeight: 900, textTransform: "uppercase", fontSize: "0.85rem" }}>
                Monthly Limit ($)
              </Typography>
              <DialogField
                placeholder="0.00"
                required
                variant="outlined"
                type="number"
                inputProps={{ step: "0.01" }}
                value={budgetValue}
                onChange={(e) => setBudgetValue(e.target.value)}
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ p: 4, pt: 0, gap: 2 }}>
            <PrimaryButton type="submit">SAVE</PrimaryButton>
            <SecondaryButton onClick={handleClose}>CANCEL</SecondaryButton>
          </DialogActions>
        </form>
      </Dialog>

      <div className="min-h-screen bg-gray-50 font-sans pb-20">
        <div className="max-w-5xl mx-auto px-6 py-12">
          
          {/* Header Section */}
          <div className="flex justify-between items-end mb-10">
            <div className="flex justify-center">
              <Title>Budgets</Title>
            </div>
            
            <motion.button
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98, y: 0 }}
              onClick={openAddDialog}
              className="bg-black text-white px-6 py-3 border-2 border-black font-bold flex items-center gap-2 shadow-[4px_4px_0px_rgba(0,0,0,1)] hover:shadow-[6px_6px_0px_rgba(0,0,0,1)] transition-all"
            >
              <Plus className="w-5 h-5" />
              NEW BUDGET
            </motion.button>
          </div>

          {/* Exceeded Alert */}
          {exceed && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8 bg-red-50 border-4 border-black p-6 flex items-center justify-between shadow-[8px_8px_0px_rgba(0,0,0,1)] relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-red-500 opacity-10 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none"></div>
              <div className="flex items-center gap-4 relative z-10">
                <div className="bg-black p-3">
                  <AlertTriangle className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h3 className="text-black font-black text-xl uppercase tracking-tight">
                    Budget Exceeded
                  </h3>
                  <div className="text-gray-700 font-medium">
                    You have exceeded your allowance in at least 1 category. Review your expenses.
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-black text-white border-4 border-black p-8 mb-12 shadow-[8px_8px_0px_rgba(200,200,200,1)]"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 divide-y-2 md:divide-y-0 md:divide-x-2 divide-gray-800">
              <div className="pt-4 md:pt-0">
                <div className="text-sm text-gray-400 font-bold tracking-widest uppercase mb-2 flex items-center gap-2">
                  <Wallet className="w-4 h-4" /> Total Budget
                </div>
                <div className="text-5xl font-light tracking-tighter">
                  ${totalBudget.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </div>
              </div>
              <div className="pt-4 md:pt-0 md:pl-8">
                <div className="text-sm text-gray-400 font-bold tracking-widest uppercase mb-2">
                  Total Spent
                </div>
                <div className="text-5xl font-light tracking-tighter">
                  ${totalSpent.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </div>
              </div>
              <div className="pt-4 md:pt-0 md:pl-8">
                <div className="text-sm text-gray-400 font-bold tracking-widest uppercase mb-2">
                  Remaining
                </div>
                <div className={`text-5xl font-light tracking-tighter ${(totalBudget - totalSpent) < 0 ? "text-red-400" : "text-white"}`}>
                  ${(totalBudget - totalSpent).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </div>
              </div>
            </div>
          </motion.div>

          <div className="space-y-6">
            {budgets.map((item, index) => {
              const percentage = item.budget === 0 ? 0 : (item.spent / item.budget) * 100;
              const remaining = item.budget - item.spent;

              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ y: -2, boxShadow: "8px 8px 0px rgba(0,0,0,1)" }}
                  className={`border-4 border-black bg-white p-6 transition-all duration-200 ${
                    item.exceeded ? "shadow-[8px_8px_0px_rgba(239,68,68,1)]" : "shadow-[4px_4px_0px_rgba(0,0,0,1)]"
                  }`}
                >
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                    {/* Category Title & Numbers */}
                    <div>
                      <h2 className="text-2xl font-black text-black uppercase tracking-tight mb-1">
                        {item.category}
                      </h2>
                      {item.budget !== 0 ? (
                        <div className="text-gray-500 font-medium flex items-center gap-2">
                          <span className="text-black font-bold">${item.spent.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span> 
                          <span>/</span> 
                          <span>${item.budget.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                        </div>
                      ) : (
                        <div className="text-gray-400 italic font-medium">Uncapped</div>
                      )}
                    </div>

                    {/* Controls & Status */}
                    <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
                      <div className="text-right">
                        {item.budget !== 0 && (
                          item.exceeded ? (
                            <div className="inline-flex items-center gap-2 bg-red-100 text-red-700 px-3 py-1 font-black text-sm uppercase border-2 border-red-700">
                              <AlertTriangle className="w-4 h-4" />
                              Exceeded
                            </div>
                          ) : (
                            <div className="text-gray-600 font-bold uppercase tracking-wide text-sm">
                              ${remaining.toLocaleString(undefined, { minimumFractionDigits: 2 })} Left
                            </div>
                          )
                        )}
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => openEditDialog(item)}
                          className="p-2 border-2 border-black hover:bg-black hover:text-white transition-colors"
                          aria-label="Edit"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(item.category)}
                          className="p-2 border-2 border-black hover:bg-red-600 hover:text-white hover:border-red-600 transition-colors"
                          aria-label="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  {item.budget !== 0 && (
                    <div className="h-8 border-2 border-black bg-gray-100 relative overflow-hidden flex w-full">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(percentage, 100)}%` }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                        className={`h-full border-r-2 border-black relative flex items-center justify-end px-2 ${
                          item.exceeded ? "bg-red-500" : "bg-black"
                        }`}
                      >
                        {percentage > 10 && (
                          <span className="text-white text-xs font-black ">
                            {percentage.toFixed(0)}%
                          </span>
                        )}
                      </motion.div>
                    </div>
                  )}
                </motion.div>
              );
            })}

            {budgets.length === 0 && (
              <div className="border-4 border-dashed border-gray-300 p-12 text-center bg-white">
                <Target className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-gray-400 uppercase tracking-widest">No Limits Set</h3>
              </div>
            )}
          </div>

          {/* Bottom Action Area */}
          <div className="flex gap-4 justify-center mt-12 border-t-4 border-black pt-8">
            <button
              onClick={() => handleSelect("/expenses")}
              className="border-4 border-black bg-white text-black px-8 py-4 font-black uppercase tracking-widest hover:bg-gray-100 hover:-translate-y-1 transition-transform shadow-[4px_4px_0px_rgba(0,0,0,1)]"
            >
              LOG AN EXPENSE
            </button>
          </div>
          
        </div>
      </div>
    </>
  );
}