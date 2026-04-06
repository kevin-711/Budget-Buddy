"use client";

import {
  Stack,
  Button,
  Typography,
  TextField,
  Select,
  FormControl,
  MenuItem,
  Pagination,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
} from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs, { Dayjs } from "dayjs";
import { styled } from "@mui/material/styles";
import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { addExpense, getExpenses } from "../api/api";
import { EXPENSE_CATEGORIES, ExpenseCategory } from "../app/types/types";
import ExpenseCard from "./ExpenseCard";
import { Plus, Filter, ReceiptText } from "lucide-react";
import { motion } from "framer-motion";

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
    },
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
  },
});

const FilterSelect = styled(Select)({
  width: "200px",
  borderRadius: "0px",
  backgroundColor: "#ffffff",
  "& .MuiOutlinedInput-notchedOutline": { border: "2px solid #000" },
  "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#000" },
  "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
    borderColor: "#000",
    borderWidth: "2px",
  },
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
  },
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
  },
});

interface ExpenseProps {
  id: string;
  name: string;
  amount: number;
  category: string;
  date: string;
  isPaid: boolean;
}

export default function Expenses() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const amountRef = useRef<HTMLInputElement>(null);
  const [category, setCategory] = useState<ExpenseCategory>("Food");
  const [isPaid, setIsPaid] = useState<boolean>(true);
  const [filterCategory, setFilterCategory] = useState<string>("All");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const itemsPerPage = 5;

  const [mesDialog, setMesDialog] = useState(false);
  const [message, setMessage] = useState("");
  const [selectedDate, setSelectedDate] = useState<Dayjs | null>(dayjs());
  const [expenses, setExpenses] = useState<ExpenseProps[]>([]);
  const [update, setUpdate] = useState(0);

  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);
  const handleCloseMes = () => setMesDialog(false);
  const handlePageChange = (event: React.ChangeEvent<unknown>, value: number) => setPage(value);

  const handleCategoryChange = (newCategory: ExpenseCategory) => {
    setCategory(newCategory);
    setIsPaid(newCategory === "Tuition" ? false : true);
  };

  const handleSubmit = async function (e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const name = nameRef.current?.value || "";
    const amount = Number(amountRef.current?.value) || 0;

    if (!selectedDate || !category) {
      setMessage("Please fill in all required fields.");
      setMesDialog(true);
      return;
    }

    try {
      const expense = await addExpense(name, amount, category, selectedDate.toDate(), isPaid);
      if (expense) {
        setMessage("Successfully added expense!");
        setUpdate((prev) => prev + 1);
      } else {
        setMessage("Couldn't add expense.");
      }
      handleClose();
      setMesDialog(true);
    } catch (err: any) {
      setMessage(err.message || "An unexpected error occurred.");
      handleClose();
      setMesDialog(true);
    }
  };

  useEffect(() => {
    (async () => {
      const catFilter = filterCategory === "All" ? undefined : filterCategory;
      const e = await getExpenses(null, null, page, itemsPerPage, catFilter);
      if (e) {
        setExpenses(e.expenses);
        setTotalPages(e.totalPages || 1);
      }
    })();
  }, [update, page, filterCategory]);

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

      {/* Add Expense Dialog */}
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
            gap: 2,
          }}
        >
          <ReceiptText className="w-8 h-8" />
          Add Expense
        </DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 3, p: 4, mt: 2 }}>
            <Stack spacing={1}>
              <Typography variant="caption" sx={{ fontWeight: 900, textTransform: "uppercase", fontSize: "0.85rem" }}>
                Name
              </Typography>
              <DialogField placeholder="e.g. Groceries" required variant="outlined" inputRef={nameRef} />
            </Stack>
            <Stack spacing={1}>
              <Typography variant="caption" sx={{ fontWeight: 900, textTransform: "uppercase", fontSize: "0.85rem" }}>
                Amount ($)
              </Typography>
              <DialogField placeholder="0.00" variant="outlined" type="number" inputProps={{ step: "0.01" }} required inputRef={amountRef} />
            </Stack>
            <Stack spacing={1}>
              <Typography variant="caption" sx={{ fontWeight: 900, textTransform: "uppercase", fontSize: "0.85rem" }}>
                Category
              </Typography>
              <FormControl fullWidth required>
                <DialogSelect value={category} onChange={(e) => handleCategoryChange(e.target.value as ExpenseCategory)}>
                  {EXPENSE_CATEGORIES.map((c) => (
                    <MenuItem key={c} value={c} sx={{ fontWeight: 600 }}>
                      {c}
                    </MenuItem>
                  ))}
                </DialogSelect>
              </FormControl>
            </Stack>
            {category === "Tuition" && (
              <Stack spacing={1}>
                <Typography variant="caption" sx={{ fontWeight: 900, textTransform: "uppercase", fontSize: "0.85rem" }}>
                  Tuition Status
                </Typography>
                <FormControl fullWidth>
                  <DialogSelect value={isPaid ? "Paid" : "Unpaid"} onChange={(e) => setIsPaid(e.target.value === "Paid")}>
                    <MenuItem value="Unpaid" sx={{ fontWeight: 600 }}>Unpaid (Upcoming)</MenuItem>
                    <MenuItem value="Paid" sx={{ fontWeight: 600 }}>Paid (Confirmed)</MenuItem>
                  </DialogSelect>
                </FormControl>
              </Stack>
            )}
            <Stack spacing={1}>
              <Typography variant="caption" sx={{ fontWeight: 900, textTransform: "uppercase", fontSize: "0.85rem" }}>
                Date
              </Typography>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DatePicker
                  value={selectedDate}
                  onChange={(val) => setSelectedDate(val)}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      sx: {
                        "& .MuiOutlinedInput-root": {
                          borderRadius: "0px",
                          border: "2px solid #000",
                          "& fieldset": { border: "none" },
                        },
                      },
                    },
                  }}
                />
              </LocalizationProvider>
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
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 gap-6">
            <div className="flex justify-center">
              <Title>Expenses</Title>
            </div>

            <motion.button
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98, y: 0 }}
              onClick={handleOpen}
              className="bg-black text-white px-6 py-3 border-2 border-black font-bold flex items-center gap-2 shadow-[4px_4px_0px_rgba(0,0,0,1)] hover:shadow-[6px_6px_0px_rgba(0,0,0,1)] transition-all whitespace-nowrap"
            >
              <Plus className="w-5 h-5" />
              LOG EXPENSE
            </motion.button>
          </div>

          {/* Control Panel / Filter Bar */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white border-4 border-black p-4 flex flex-col md:flex-row items-start md:items-center justify-between mb-8 shadow-[4px_4px_0px_rgba(0,0,0,1)] gap-4"
          >
            <div className="flex items-center gap-2 font-black uppercase tracking-tight text-lg">
              <Filter className="w-6 h-6" />
              Filter
            </div>
            <FormControl size="small">
              <FilterSelect
                value={filterCategory}
                onChange={(e) => {
                  setFilterCategory(e.target.value as string);
                  setPage(1); // Reset page on filter change
                }}
                displayEmpty
              >
                <MenuItem value="All" >All Categories</MenuItem>
                {EXPENSE_CATEGORIES.map((c) => (
                  <MenuItem key={c} value={c} >
                    {c}
                  </MenuItem>
                ))}
              </FilterSelect>
            </FormControl>
          </motion.div>

          {/* Expense Feed */}
          <div className="space-y-4">
            {expenses.length > 0 ? (
              expenses.map((exp, index) => (
                <motion.div
                  key={exp.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <ExpenseCard {...exp} setUpdate={setUpdate} setMesDialog={setMesDialog} setMessage={setMessage} />
                </motion.div>
              ))
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="border-4 border-dashed border-gray-300 p-16 text-center bg-white"
              >
                <ReceiptText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-2xl font-black text-gray-400 uppercase tracking-widest">No Records Found</h3>
                <p className="text-gray-400 font-medium mt-2">No expenses match your current filters.</p>
              </motion.div>
            )}
          </div>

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