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
} from "@mui/material";
import { styled } from "@mui/material/styles";
import Link from "next/link";
import { addBudget, editBudget, getBudget } from "@/api/api";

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

interface Budget {
  email: string;
  category: string;
  budget: number;
  spent: number;
  exceeded: boolean;
}

export default function Budget() {
  const router = useRouter();
  const categoryRef = useRef<HTMLInputElement>(null);
  const budgetRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [totalBudget, setTotalBudget] = useState(0);
  const [totalSpent, setTotalSpent] = useState(0);
  const [update, setUpdate] = useState(0);
  const [mesDialog, setMesDialog] = useState(false);
  const [message, setMessage] = useState("");
  const [exceed, setExceed] = useState(false);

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

  const handleSubmit = async function (e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const budget = Number(budgetRef.current?.value) || 0;
    const category = categoryRef.current?.value || "";
    try {
      const bud = await addBudget(category, budget);
      if (bud) {
        setMessage("Successfully added budget!");
        setUpdate((prevUpdate) => prevUpdate + 1);
      } else {
        setMessage("Couldn't add budget.");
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

  useEffect(
    function () {
      (async () => {
        const e = await getBudget();
        if (e) {
          setBudgets(e.budgets);
          setTotalBudget(e.budgets.reduce((sum, item) => sum + item.budget, 0));
          setTotalSpent(e.budgets.reduce((sum, item) => sum + item.spent, 0));
          setExceed(e.budgets.some((item) => item.exceeded));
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
          {"Edit Budgets"}
        </DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent
            sx={{ display: "flex", flexDirection: "column", gap: 0.5, mt: 1 }}
          >
            <Stack spacing={0.5}>
              <Typography variant="caption" fontWeight="bold">
                Category
              </Typography>
              <DialogField
                placeholder="Category"
                required
                variant="outlined"
                inputRef={categoryRef}
              />
            </Stack>
            <Stack spacing={0.5}>
              <Typography variant="caption" fontWeight="bold">
                Budget
              </Typography>
              <DialogField
                placeholder="0.00"
                required
                variant="outlined"
                inputRef={budgetRef}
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
        {/* Screen Label */}
        <div className="bg-gray-800 text-white px-6 py-3 text-sm">
          SCREEN: BUDGET OVERVIEW
        </div>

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
                onClick={() => handleOpen()}
                className="border-4 border-gray-800 bg-gray-800 text-white px-8 py-4 hover:bg-gray-700"
              >
                ADD BUDGET
              </button>
              <button
                onClick={() => handleSelect("/add-expense")}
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
