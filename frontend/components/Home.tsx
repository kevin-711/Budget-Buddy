'use client';

import { Stack, Button, Typography } from '@mui/material';
import { styled } from '@mui/material/styles';
import { useRouter } from "next/navigation";

const Title = styled(Typography)(({ theme }) => ({
  ...theme.typography.h2,
}));

const Subtitle = styled(Typography)(({ theme }) => ({
  ...theme.typography.h6,
  color: theme.palette.grey[800],
}));

const LoginButton = styled(Button)(({ theme }) => ({
  ...theme.typography.h5, 
  backgroundColor: "#000000", 
  color: "#FFFFFF",
  '&:hover': {
    backgroundColor: theme.palette.grey[800],
  },
}));

export default function Home() {

  const router = useRouter();

  const handleRegister = function () {
    router.push("/register");
  }

  const handleLogin = function () {
    router.push("/login");
  }

  const handleExpenses = function () {
    router.push("/expenses");
  }

  return (
    <Stack 
      justifyContent="center" 
      alignItems="center" 
      sx={{ height: '100vh', textAlign: 'center' }}
      spacing={15}
    >
      <Stack spacing={1}> 
        <Title>Financial Portfolio</Title>
        <Subtitle>Track your finances.</Subtitle>
        <LoginButton onClick={handleExpenses} >View Expenses</LoginButton>
      </Stack>
    </Stack>
  );
}