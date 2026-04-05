"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useEffect } from "react";
import { AlertTriangle } from "lucide-react";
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
import Link from "next/link";
import { BudgetProps } from "../../../types/types";
import { addBudget, editBudget, getBudget, deleteBudget } from "@/api/api";
import { EXPENSE_CATEGORIES, ExpenseCategory } from "../../../types/types";

const DialogField = styled(TextField)({
  width: "100%",
  "& .MuiOutlinedInput-root": {
    borderRadius: "0px",
    "& fieldset": { borderColor: "#bdc3c7" },
    "&:hover fieldset": { borderColor: "#222d3a" },
    "&.Mui-focused fieldset": { borderColor: "#222d3a" },
  },
  "& .MuiInputLabel-root": { color: "#333", fontWeight: 600 },
});

const DialogSelect = styled(Select)({
  width: "100%",
  borderRadius: "0px",
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "#bdc3c7" },
  "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#222d3a" },
  "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#222d3a" },
});

const PrimaryButton = styled(Button)({
  backgroundColor: "#222d3a",
  color: "#ffffff",
  borderRadius: "0px",
  padding: "12px 24px",
  fontWeight: "bold",
  flex: 1,
  "&:hover": { backgroundColor: "#1a222c" },
});

const SecondaryButton = styled(Button)({
  backgroundColor: "#ffffff",
  color: "#222d3a",
  border: "2px solid #222d3a",
  borderRadius: "0px",
  padding: "12px 24px",
  fontWeight: "bold",
  flex: 1,
  "&:hover": { backgroundColor: "#f5f5f5" },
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
    const formData = new FormData(e.currentTarget);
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
      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="md"
        PaperProps={{
          sx: {
            width: "600px",
            backgroundColor: "#FFFFFF",
            border: "2px solid #222d3a",
            color: "#000000",
          },
        }}
      >
        <DialogTitle
          sx={{
            fontWeight: "bold",
            fontSize: "1.5rem",
            pb: 1,
            display: "flex",
            justifyContent: "center",
          }}
        >
          {mode === "add" ? "Add Budget" : "Edit Budget"}
        </DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent
            sx={{ display: "flex", flexDirection: "column", gap: 0.5, mt: 1 }}
          >
            <Stack spacing={0.5}>
            <Typography variant="caption" fontWeight="bold">Category</Typography>
            <FormControl fullWidth required>
              <DialogSelect
                disabled={mode === "edit"}
                value={categoryValue}
                onChange={(e) => setCategoryValue(e.target.value as ExpenseCategory)}
                displayEmpty
              >
                {EXPENSE_CATEGORIES.map((c) => (
                  <MenuItem key={c} value={c}>
                    {c}
                  </MenuItem>
                ))}
              </DialogSelect>
            </FormControl>
          </Stack>
            <Stack spacing={0.5}>
              <Typography variant="caption" fontWeight="bold">
                Budget
              </Typography>
              <DialogField
                placeholder="0.00"
                required
                variant="outlined"
                value={budgetValue}
                onChange={(e) => setBudgetValue(e.target.value)}
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ p: 3, gap: 2 }}>
            <PrimaryButton type="submit">SAVE</PrimaryButton>
            <SecondaryButton onClick={handleClose}>CANCEL</SecondaryButton>
          </DialogActions>
        </form>
      </Dialog>

      <div className="min-h-screen bg-gray-100">
        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="bg-white border-4 border-gray-800 p-8">
            <h1 className="text-2xl text-gray-800 mb-8">Budget Overview</h1>

            {/* Budget Exceeded Alert */}
            {exceed && (
              <>
                <div className="mb-8 bg-red-50 border-4 border-red-800 p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <AlertTriangle className="w-6 h-6 text-red-800" />
                    <div>
                      <h3 className="text-red-800 font-bold text-lg">
                        Budget Exceeded
                      </h3>
                      <div className="text-sm">
                        You've exceeded your budget in at least 1 category this
                        month. Review your expenses.
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Overall Summary */}
            <div className="border-2 border-gray-400 p-6 mb-8 bg-gray-50">
              <div className="grid grid-cols-3 gap-6">
                <div>
                  <div className="text-sm text-gray-500 mb-1">Total Budget</div>
                  <div className="text-2xl text-gray-800">
                    ${totalBudget.toFixed(2)}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-500 mb-1">Total Spent</div>
                  <div className="text-2xl text-gray-800">
                    ${totalSpent.toFixed(2)}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-500 mb-1">Remaining</div>
                  <div className="text-2xl text-gray-800">
                    ${(totalBudget - totalSpent).toFixed(2)}
                  </div>
                </div>
              </div>
            </div>

            {/* Category Budgets */}
            <div className="space-y-6">
              {budgets.map((item, index) => {
                const percentage = (item.spent / item.budget) * 100;
                const remaining = item.budget - item.spent;

                return (
                  <div
                    key={index}
                    className={`border-2 ${
                      item.exceeded
                        ? "border-gray-800 bg-gray-50"
                        : "border-gray-400"
                    } p-6`}
                  >
                    {/* Category Header */}
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <div className="text-lg text-gray-800 mb-1">
                          {item.category}
                        </div>
                        {item.budget != 0 && (
                          <div className="text-sm text-gray-500">
                            ${item.spent.toFixed(2)} of $
                            {item.budget.toFixed(2)}
                          </div>
                        )}
                      </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => openEditDialog(item)}
                            className="border-2 border-gray-800 bg-white text-gray-800 px-3 py-1 hover:bg-gray-100 text-sm"
                          >
                            EDIT
                          </button>
                          <button
                            onClick={() => handleDelete(item.category)}
                            className="border-2 border-gray-800 bg-white text-gray-800 px-3 py-1 hover:bg-gray-100 text-sm"
                          >
                            DELETE
                          </button>
                        </div>
                      <div className="text-right">
                        {item.budget !== 0 &&
                          (item.exceeded ? (
                            <div className="flex items-center gap-2 text-gray-800">
                              <AlertTriangle className="w-5 h-5" />
                              <span>EXCEEDED</span>
                            </div>
                          ) : (
                            <div className="text-gray-600">
                              ${remaining.toFixed(2)} left
                            </div>
                          ))}
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="space-y-2">
                      {item.budget != 0 ? (
                        <div className="border-2 border-gray-400 h-8 bg-white overflow-hidden">
                          <div
                            className={`h-full ${
                              item.exceeded ? "bg-red-600" : "bg-gray-800"
                            } flex items-center justify-center text-xs text-white`}
                            style={{ width: `${Math.min(percentage, 100)}%` }}
                          >
                            {percentage >= 20 && `${percentage.toFixed(0)}%`}
                          </div>
                        </div>
                      ) : (
                        <div className="text-md">No budget set.</div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 justify-center mt-8">
              <button
                onClick={openAddDialog}
                className="border-4 border-gray-800 bg-gray-800 text-white px-8 py-4 hover:bg-gray-700"
              >
                ADD BUDGET
              </button>
              <button
                onClick={() => handleSelect("/expenses")}
                className="border-4 border-gray-800 bg-white text-gray-800 px-8 py-4 hover:bg-gray-100"
              >
                ADD EXPENSE
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
