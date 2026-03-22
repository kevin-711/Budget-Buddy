import React, { Dispatch, SetStateAction, useState } from 'react';
import { Stack, Typography, Card, Box, IconButton, Divider } from '@mui/material';
import { styled } from '@mui/material/styles';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import dayjs from 'dayjs';
import { deleteExpense } from '../api/api';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import EditExpenseModal from './EditExpenseModal';

const StyledCard = styled(Card)({
  borderRadius: 0,
  border: '1px solid #e0e0e0',
  boxShadow: 'none',
  transition: '0.2s',
  '&:hover': {
    borderColor: '#222d3a',
    backgroundColor: '#f9fafb',
  },
});

const CategoryTag = styled(Box)({
  fontSize: '0.75rem',
  fontWeight: 'bold',
  textTransform: 'uppercase',
  color: '#4b5563',
  backgroundColor: '#f3f4f6',
  padding: '2px 8px',
  display: 'inline-block',
  marginBottom: '4px',
});

const StatusTag = styled(Box)({
  fontSize: '0.65rem',
  fontWeight: 'bold',
  textTransform: 'uppercase',
  color: '#ffffff',
  backgroundColor: '#ef4444',
  padding: '1px 6px',
  display: 'inline-block',
  marginLeft: '8px',
  verticalAlign: 'middle',
  borderRadius: '2px'
});

interface ExpenseProps {
  id: string;
  name: string;
  amount: number;
  category: string;
  date: string;
  isPaid: boolean;
  setUpdate: Dispatch<SetStateAction<number>>;
  setMesDialog: Dispatch<SetStateAction<boolean>>;
  setMessage: Dispatch<SetStateAction<string>>;
}

export default function ExpenseCard({ id, name, amount, category, date, isPaid, setUpdate, setMesDialog, setMessage }: ExpenseProps) {
  const [isEditOpen, setIsEditOpen] = useState(false);

  const handleDelete = async function () {
    const del = await deleteExpense(id);
    if (del) {
      setUpdate(prevUpdate => prevUpdate + 1);
      setMessage("Successfully deleted expense!");
    }
    else {
      setMessage("Could not delete expense.");
    }
    setMesDialog(true);
  }

  return (
    <> 
      <StyledCard sx={{ width: '100%', maxWidth: '700px', mb: 2 }}>
        <Stack direction="row" alignItems="center" spacing={3} sx={{ p: 2 }}>
          <Box sx={{ textAlign: 'center', minWidth: '60px', borderRight: '1px solid #e0e0e0', pr: 2 }}>
            <Typography variant="caption" fontWeight="bold" color="text.secondary">
              {dayjs(date).format('MMM')}
            </Typography>
            <Typography variant="h5" fontWeight="bold">
              {dayjs(date).format('DD')}
            </Typography>
          </Box>
          <Box sx={{ flexGrow: 1 }}>
            <CategoryTag>{category}</CategoryTag>
            {!isPaid && <StatusTag>UNPAID</StatusTag>}
            <Typography variant="h6" fontWeight="bold" sx={{ lineHeight: 1.2 }}>
              {name}
            </Typography>
          </Box>
          <Box sx={{ textAlign: 'right', minWidth: '100px' }}>
            <Typography variant="h5" fontWeight="bold" color="#222d3a">
              ${amount.toFixed(2)}
            </Typography>
          </Box>
          <Stack direction="row" spacing={1}>
            <IconButton size="small" onClick={() => setIsEditOpen(true)} sx={{ color: '#9ca3af', '&:hover': { color: '#3b82f6' } }}>
                <EditOutlinedIcon fontSize="small" />
            </IconButton>
            <IconButton size="small" sx={{ color: '#9ca3af', '&:hover': { color: '#ef4444' } }}>
              <DeleteOutlineIcon onClick={handleDelete} fontSize="small" />
            </IconButton>
          </Stack>
        </Stack>
      </StyledCard>

      <EditExpenseModal 
        open={isEditOpen} 
        onClose={() => setIsEditOpen(false)} 
        expense={{ id, name, amount, category, date, isPaid }}
        setUpdate={setUpdate}
        setMesDialog={setMesDialog}
        setMessage={setMessage}
      />
    </>
  );
}