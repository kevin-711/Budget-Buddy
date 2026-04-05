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
  "&:hover": {
    backgroundColor: "#111827",
  },
}));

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

interface ExpenseProps {
  id: string;
  name: string;
  amount: number;
  category: string;
  date: string;
}

export default function Expenses() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const amountRef = useRef<HTMLInputElement>(null);
  const [category, setCategory] = useState<ExpenseCategory>("Food");
  const [mesDialog, setMesDialog] = useState(false);
  const [message, setMessage] = useState("");
  const [selectedDate, setSelectedDate] = useState<Dayjs | null>(dayjs());
  const [expenses, setExpenses] = useState<ExpenseProps[]>([]);
  const [update, setUpdate] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const itemsPerPage = 5;
  const [filterCategory, setFilterCategory] = useState<string>("All");

  const handleOpen = function () {
    setOpen(true);
  };

  const handleClose = function () {
    setOpen(false);
  };

  const handleCloseMes = function () {
    setMesDialog(false);
  };

  const handlePageChange = (event: React.ChangeEvent<unknown>, value: number) => {
    setPage(value);
  };

  const handleSubmit = async function (e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const name = nameRef.current?.value || "";
    const amount = Number(amountRef.current?.value) || 0;
    if (!selectedDate) {
      setMessage("Please select a date.");
      setMesDialog(true);
      return;
    }

    if (!category) {
      setMessage("Please select a category.");
      setMesDialog(true);
      return;
    }

    const date = selectedDate.toDate();
    try {
      const expense = await addExpense(name, amount, category, date);
      if (expense) {
        setMessage("Successfully added expense!");
        setUpdate((prevUpdate) => prevUpdate + 1);
      } else {
        setMessage("Couldn't add expense.");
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

  useEffect(() => {
    (async () => {
      let e;
      if (filterCategory == "All"){
        e = await getExpenses(null, null, page, itemsPerPage);
      }
      else {
        e = await getExpenses(null, null, page, itemsPerPage, filterCategory);
      }
      if (e) {
        setExpenses(e.expenses);
        setTotalPages(e.totalPages || 1);
      }
    })();
  }, [update, page, filterCategory]);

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
          {"Add an Expense"}
        </DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent
            sx={{ display: "flex", flexDirection: "column", gap: 0.5, mt: 1 }}
          >
            <Stack spacing={0.5}>
              <Typography variant="caption" fontWeight="bold">
                Name
              </Typography>
              <DialogField
                placeholder="Select name"
                required
                variant="outlined"
                inputRef={nameRef}
              />
            </Stack>
            <Stack spacing={0.5}>
              <Typography variant="caption" fontWeight="bold">
                Amount ($)
              </Typography>
              <DialogField
                placeholder="0.00"
                variant="outlined"
                required
                inputRef={amountRef}
              />
            </Stack>
            <Stack spacing={0.5}>
              <Typography variant="caption" fontWeight="bold">
                Category
              </Typography>
              <FormControl fullWidth required>
                <DialogSelect
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as ExpenseCategory)
                  }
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
                Date
              </Typography>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DatePicker
                  value={selectedDate}
                  onChange={(newValue) => setSelectedDate(newValue)}
                  slotProps={{
                    textField: {
                      variant: "outlined",
                      placeholder: "MM/DD/YYYY",
                      fullWidth: true,
                      sx: {
                        "& .MuiOutlinedInput-root": {
                          borderRadius: "0px",
                          "& fieldset": { borderColor: "#bdc3c7" },
                          "&:hover fieldset": { borderColor: "#222d3a" },
                          "&.Mui-focused fieldset": { borderColor: "#222d3a" },
                        },
                      },
                    },
                  }}
                />
              </LocalizationProvider>
            </Stack>
          </DialogContent>
          <DialogActions sx={{ p: 3, gap: 2 }}>
            <PrimaryButton type="submit">SAVE</PrimaryButton>
            <SecondaryButton onClick={handleClose}>CANCEL</SecondaryButton>
          </DialogActions>
        </form>
      </Dialog>

      <Stack sx={{ height: "100vh" }} spacing={5}>
        <Stack
          justifyContent="center"
          alignItems="center"
          sx={{ textAlign: "center" }}
          spacing={5}
        >
          <Stack spacing={5}>
            <Title>Expenses</Title>
            <AddButton
              onClick={handleOpen}
              startIcon={<AddIcon sx={{ fontSize: 24 }} />}
            >
              {" "}
              Add Expense{" "}
            </AddButton>

            <Stack
              direction="row"
              alignItems="center"
              spacing={2}
              sx={{ mt: 2 }}
            >
              <Typography variant="body2" fontWeight="bold">
                Filter by Category:
              </Typography>
              <FormControl size="small">
                <FilterSelect
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value as string)}
                >
                  <MenuItem value="All">All Categories</MenuItem>
                  {EXPENSE_CATEGORIES.map((c) => (
                    <MenuItem key={c} value={c}>
                      {c}
                    </MenuItem>
                  ))}
                </FilterSelect>
              </FormControl>
            </Stack>
          </Stack>
        </Stack>
        <Stack spacing={2} alignItems="center" sx={{ width: "100%", mt: 5 }}>
          {expenses.length > 0 ? (
            expenses.map((exp) => (
              <ExpenseCard
                key={exp.id}
                id={exp.id}
                name={exp.name}
                amount={exp.amount}
                category={exp.category}
                date={exp.date}
                setUpdate={setUpdate}
                setMesDialog={setMesDialog}
                setMessage={setMessage}
              />
            ))
          ) : (
            <Stack
              sx={{ py: 10, opacity: 0.6 }}
              alignItems="center"
              spacing={1}
            >
              <Typography variant="h6">
                {filterCategory === "All"
                  ? "No expenses recorded yet."
                  : `No expenses found in "${filterCategory}".`}
              </Typography>
              <Typography variant="body2">
                Click the "Add Expense" button above to get started.
              </Typography>
            </Stack>
          )}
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
                  }
                }
              }}
            />
          )}
        </Stack>
      </Stack>
    </>
  );
}
