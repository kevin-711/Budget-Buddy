"use client";

import {
  Stack,
  Button,
  Typography,
  TextField,
  Select,
  FormControl,
  MenuItem,
  Pagination
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogActions from "@mui/material/DialogActions";
import Dialog from "@mui/material/Dialog";
import ExpenseCard from "./ExpenseCard";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs, { Dayjs } from "dayjs";
import { styled } from "@mui/material/styles";
import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { addExpense, getExpenses } from "../api/api";
import { EXPENSE_CATEGORIES, ExpenseCategory } from "../app/types/types";

const Title = styled(Typography)(({ theme }) => ({
  ...theme.typography.h2,
}));

const FilterSelect = styled(Select)({
  width: "200px",
  borderRadius: "4px",
  backgroundColor: "#ffffff",
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "#bdc3c7" },
  "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#222d3a" },
  "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#222d3a" },
});

const AddButton = styled(Button)(({ theme }) => ({
  backgroundColor: "#1f2937",
  color: "#FFFFFF",
  padding: "10px 24px",
  borderRadius: "4px",
  textTransform: "none",
  fontWeight: 600,
  fontSize: "1rem",
  display: "flex",
  alignItems: "center",
  gap: "8px",
  "&:hover": { backgroundColor: "#111827" },
}));

const DialogField = styled(TextField)({
  width: "100%",
  "& .MuiOutlinedInput-root": {
    borderRadius: "0px",
    "& fieldset": { borderColor: "#bdc3c7" },
    "&:hover fieldset": { borderColor: "#222d3a" },
    "&.Mui-focused fieldset": { borderColor: "#222d3a" },
  },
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
      <Dialog open={mesDialog} onClose={handleCloseMes}>
        <DialogContent><DialogContentText>{message}</DialogContentText></DialogContent>
        <DialogActions><Button onClick={handleCloseMes}>Close</Button></DialogActions>
      </Dialog>
      <Dialog open={open} onClose={handleClose} maxWidth="md" PaperProps={{ sx: { width: "600px", border: "2px solid #222d3a" } }}>
        <DialogTitle sx={{ fontWeight: "bold", display: "flex", justifyContent: "center" }}>Add an Expense</DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <Stack spacing={0.5}>
              <Typography variant="caption" fontWeight="bold">Name</Typography>
              <DialogField placeholder="Select name" required variant="outlined" inputRef={nameRef} />
            </Stack>
            <Stack spacing={0.5}>
              <Typography variant="caption" fontWeight="bold">Amount ($)</Typography>
              <DialogField placeholder="0.00" variant="outlined" required inputRef={amountRef} />
            </Stack>
            <Stack spacing={0.5}>
              <Typography variant="caption" fontWeight="bold">Category</Typography>
              <FormControl fullWidth required>
                <DialogSelect value={category} onChange={(e) => handleCategoryChange(e.target.value as ExpenseCategory)}>
                  {EXPENSE_CATEGORIES.map((c) => (<MenuItem key={c} value={c}>{c}</MenuItem>))}
                </DialogSelect>
              </FormControl>
            </Stack>
            {category === "Tuition" && (
              <Stack spacing={0.5}>
                <Typography variant="caption" fontWeight="bold">Tuition Status</Typography>
                <FormControl fullWidth>
                  <DialogSelect value={isPaid ? "Paid" : "Unpaid"} onChange={(e) => setIsPaid(e.target.value === "Paid")}>
                    <MenuItem value="Unpaid">Unpaid (Upcoming)</MenuItem>
                    <MenuItem value="Paid">Paid (Confirmed)</MenuItem>
                  </DialogSelect>
                </FormControl>
              </Stack>
            )}

            <Stack spacing={0.5}>
              <Typography variant="caption" fontWeight="bold">Date</Typography>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DatePicker value={selectedDate} onChange={(val) => setSelectedDate(val)} slotProps={{ textField: { fullWidth: true, sx: { "& .MuiOutlinedInput-root": { borderRadius: "0px" } } } }} />
              </LocalizationProvider>
            </Stack>
          </DialogContent>
          <DialogActions sx={{ p: 3, gap: 2 }}>
            <PrimaryButton type="submit">SAVE</PrimaryButton>
            <SecondaryButton onClick={handleClose}>CANCEL</SecondaryButton>
          </DialogActions>
        </form>
      </Dialog>
      <Stack sx={{ minHeight: "100vh", p: 5 }} spacing={5} alignItems="center">
        <Stack spacing={3} alignItems="center">
          <Title>Expenses</Title>
          <AddButton onClick={handleOpen} startIcon={<AddIcon />}>Add Expense</AddButton>
          <Stack direction="row" alignItems="center" spacing={2} sx={{ mt: 2 }}>
            <Typography variant="body2" fontWeight="bold">Filter by Category:</Typography>
            <FormControl size="small">
              <FilterSelect value={filterCategory} onChange={(e) => setFilterCategory(e.target.value as string)}>
                <MenuItem value="All">All Categories</MenuItem>
                {EXPENSE_CATEGORIES.map((c) => (<MenuItem key={c} value={c}>{c}</MenuItem>))}
              </FilterSelect>
            </FormControl>
          </Stack>
        </Stack>

        <Stack spacing={2} alignItems="center" sx={{ width: "100%" }}>
          {expenses.length > 0 ? (
            expenses.map((exp) => (
              <ExpenseCard key={exp.id} {...exp} setUpdate={setUpdate} setMesDialog={setMesDialog} setMessage={setMessage} />
            ))
          ) : (
            <Typography sx={{ py: 10, opacity: 0.6 }}>No expenses found.</Typography>
          )}
          {totalPages > 1 && (
            <Pagination count={totalPages} page={page} onChange={handlePageChange} shape="rounded" sx={{ mt: 4 }} />
          )}
        </Stack>
      </Stack>
    </>
  );
}
