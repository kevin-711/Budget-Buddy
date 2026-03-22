import React, { useState } from 'react';
import { 
  Dialog, DialogTitle, DialogContent, DialogActions, 
  Button, TextField, MenuItem, FormControl, InputLabel, Select 
} from '@mui/material';
import dayjs from 'dayjs';
import { editExpense } from '../api/api'; 
import { EXPENSE_CATEGORIES } from '../app/types/types';

interface EditExpenseModalProps {
  open: boolean;
  onClose: () => void;
  expense: {
    id: string;
    name: string;
    amount: number;
    category: string;
    date: string;
    isPaid: boolean;
  };
  setUpdate: React.Dispatch<React.SetStateAction<number>>;
  setMesDialog: React.Dispatch<React.SetStateAction<boolean>>;
  setMessage: React.Dispatch<React.SetStateAction<string>>;
}

export default function EditExpenseModal({ 
  open, onClose, expense, setUpdate, setMesDialog, setMessage 
}: EditExpenseModalProps) {
  const [name, setName] = useState(expense.name);
  const [amount, setAmount] = useState(expense.amount.toString());
  const [category, setCategory] = useState(expense.category);
  const [date, setDate] = useState(dayjs(expense.date).format('YYYY-MM-DD'));
  const [isPaid, setIsPaid] = useState(expense.isPaid);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const updated = await editExpense(expense.id, {
        name,
        amount: parseFloat(amount),
        category,
        date,
        isPaid
      });
      
      if (updated) {
        setUpdate(prev => prev + 1); 
        setMessage("Successfully updated expense!");
      } else {
        setMessage("Could not update expense.");
      }
    } catch (error) {
      setMessage("Error updating expense.");
    } finally {
      setMesDialog(true);
      onClose();
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle fontWeight="bold">Edit Expense</DialogTitle>
      <form onSubmit={handleSubmit}>
        <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <TextField 
            label="Expense Name" 
            value={name} 
            onChange={(e) => setName(e.target.value)} 
            required 
            fullWidth 
          />
          <TextField 
            label="Amount" 
            type="number" 
            value={amount} 
            onChange={(e) => setAmount(e.target.value)} 
            required 
            fullWidth 
            inputProps={{ step: "0.01" }}
          />
          <FormControl fullWidth>
            <InputLabel>Category</InputLabel>
            <Select 
              value={category} 
              label="Category" 
              onChange={(e) => {
                const newCat = e.target.value as string;
                setCategory(newCat);
                if (newCat !== "Tuition") setIsPaid(true);
              }}
            >
              {EXPENSE_CATEGORIES.map((cat) => (
                <MenuItem key={cat} value={cat}>{cat}</MenuItem>
              ))}
            </Select>
          </FormControl>

          {category === "Tuition" && (
            <FormControl fullWidth>
              <InputLabel>Status</InputLabel>
              <Select 
                value={isPaid ? "Paid" : "Unpaid"} 
                label="Status"
                onChange={(e) => setIsPaid(e.target.value === "Paid")}
              >
                <MenuItem value="Unpaid">Unpaid</MenuItem>
                <MenuItem value="Paid">Paid</MenuItem>
              </Select>
            </FormControl>
          )}

          <TextField 
            label="Date" 
            type="date" 
            value={date} 
            onChange={(e) => setDate(e.target.value)} 
            required 
            fullWidth 
            InputLabelProps={{ shrink: true }}
          />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={onClose} color="inherit">Cancel</Button>
          <Button type="submit" variant="contained" color="primary">Save Changes</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}