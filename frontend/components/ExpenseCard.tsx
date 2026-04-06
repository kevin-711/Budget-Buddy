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
  border: '2px solid #000000',
  boxShadow: '4px 4px 0px rgba(0,0,0,1)',
  transition: 'all 0.2s ease-in-out',
  backgroundColor: '#ffffff',
  '&:hover': {
    transform: 'translate(-2px, -2px)',
    boxShadow: '6px 6px 0px rgba(0,0,0,1)',
  },
});

const CategoryTag = styled(Box)({
  fontSize: '0.75rem',
  fontWeight: '900',
  textTransform: 'uppercase',
  color: '#000000',
  backgroundColor: '#f3f4f6',
  border: '2px solid #000000',
  padding: '2px 8px',
  display: 'inline-block',
  marginBottom: '4px',
});

const StatusTag = styled(Box)({
  fontSize: '0.65rem',
  fontWeight: '900',
  textTransform: 'uppercase',
  color: '#b91c1c',
  backgroundColor: '#fef2f2',
  border: '2px solid #b91c1c',
  padding: '2px 6px',
  display: 'inline-block',
  marginLeft: '8px',
  verticalAlign: 'middle',
  borderRadius: '0px'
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
      <StyledCard sx={{ width: '100%', mb: 2 }}>
        <Stack direction="row" alignItems="center" spacing={3} sx={{ p: 2, px: 3 }}>
          
          {/* Date Block */}
          <Box sx={{ textAlign: 'center', minWidth: '60px', borderRight: '2px solid #000', pr: 3 }}>
            <Typography variant="caption" fontWeight="900" sx={{ textTransform: 'uppercase', color: '#666' }}>
              {dayjs(date).format('MMM')}
            </Typography>
            <Typography variant="h5" fontWeight="900" sx={{ color: '#000' }}>
              {dayjs(date).format('DD')}
            </Typography>
          </Box>
          
          {/* Main Info Block */}
          <Box sx={{ flexGrow: 1 }}>
            <CategoryTag>{category}</CategoryTag>
            {!isPaid && <StatusTag>UNPAID</StatusTag>}
            <Typography variant="h6" fontWeight="900" sx={{ lineHeight: 1.2, color: '#000', mt: 0.5 }}>
              {name}
            </Typography>
          </Box>
          
          {/* Amount Block */}
          <Box sx={{ textAlign: 'right', minWidth: '100px' }}>
            <Typography variant="h5" fontWeight="900" sx={{ color: '#000' }}>
              ${amount.toFixed(2)}
            </Typography>
          </Box>
          
          {/* Action Buttons */}
          <Stack direction="row" spacing={1} sx={{ pl: 2 }}>
            <IconButton 
              size="small" 
              onClick={() => setIsEditOpen(true)} 
              sx={{ 
                borderRadius: '0px', 
                border: '2px solid transparent',
                color: '#6b7280', 
                '&:hover': { color: '#fff', backgroundColor: '#000', borderColor: '#000' } 
              }}
            >
                <EditOutlinedIcon fontSize="small" />
            </IconButton>
            <IconButton 
              size="small" 
              onClick={handleDelete}
              sx={{ 
                borderRadius: '0px',
                border: '2px solid transparent',
                color: '#6b7280', 
                '&:hover': { color: '#fff', backgroundColor: '#dc2626', borderColor: '#dc2626' } 
              }}
            >
              <DeleteOutlineIcon fontSize="small" />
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