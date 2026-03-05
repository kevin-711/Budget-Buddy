import React, { useState } from 'react';
import { 
  Dialog, DialogTitle, DialogContent, DialogActions, 
  Button, TextField, MenuItem, FormControl, InputLabel, Select 
} from '@mui/material';
import dayjs from 'dayjs';
import { editExpense } from '../api/api'; 

interface EditExpenseModalProps {
  open: boolean;
  onClose: () => void;
  expense: {
    id: string;
    name: string;
    amount: number;
    category: string;
    date: string;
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const updated = await editExpense(expense.id, {
        name,
        amount: parseFloat(amount),
        category,
        date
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
              onChange={(e) => setCategory(e.target.value)}
            >
              <MenuItem value="Food">Food</MenuItem>
              <MenuItem value="Transport">Transport</MenuItem>
              <MenuItem value="Subscription">Subscription</MenuItem>
              <MenuItem value="Tuition">Tuition</MenuItem>
            </Select>
          </FormControl>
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