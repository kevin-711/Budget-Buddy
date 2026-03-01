"use client";

import { Stack, Button, Typography, TextField, Dialog, DialogContent, DialogActions } from "@mui/material";
import UserType from '../../../components/UserType';
import { styled } from "@mui/material/styles";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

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
  "&:hover": {
    backgroundColor: theme.palette.grey[800],
  },
}));

export default function Register() {
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passRef = useRef<HTMLInputElement>(null);
  const confirmRef = useRef<HTMLInputElement>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [dialog, setDialog] = useState(false);

  const handleLogin = function () {
    router.push("/login");
  };

  const handleHome = function () {
    router.push("/dashboard");
  };

  const handleClose = function () {
    setDialog(false);
  }

  const router = useRouter();

  const handleSubmit = async function (e: React.FormEvent<HTMLFormElement>) {
    try {
      e.preventDefault();

      const form = e.currentTarget;
      const pass = passRef.current?.value || "";
      const confirm = confirmRef.current?.value || "";

      if (pass === confirm) {
        setDialog(true);
      } else {
        throw new Error("Passwords don't match.");
      }
    } catch (err: any) {
      console.log(err);

      if (err.message) {
        setErrorMessage(err.message);
      } else if (err?.errors) {
        setErrorMessage(err.errors[0]?.msg);
      } else {
        setErrorMessage("An unexpected error occurred.");
      }
    }
  };

  return (
    <>
    <Dialog
        open={dialog}
        onClose={handleClose}
        PaperProps={{
          sx: {
            backgroundColor: "#FFFFFF",
            border: '2px solid #222d3a',
            color: "#000000",
          },
        }}
      >
        <DialogContent>
          <UserType 
            name={nameRef.current?.value || ""}
            email={emailRef.current?.value || ""}
            pass={passRef.current?.value || ""}
            setErrorMessage={setErrorMessage}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Close</Button>
        </DialogActions>
      </Dialog>
    <Stack
      justifyContent="center"
      alignItems="center"
      sx={{ height: "100vh", textAlign: "center" }}
      spacing={5}
      component="form"
      onSubmit={handleSubmit}
    >
      <Stack spacing={0.5} sx={{ width: "100%" }}>
        <Title>Create Account</Title>
        <Typography color="red">{errorMessage}</Typography>
      </Stack>
      <Stack spacing={2} sx={{ width: "100%", maxWidth: "300px" }}>
        <TextField size="small" required label="Full Name" inputRef={nameRef} />
        <TextField size="small" required label="Email" inputRef={emailRef} />
        <TextField
          size="small"
          required
          label="Password"
          type="password"
          inputRef={passRef}
        />
        <TextField
          size="small"
          required
          label="Confirm Password"
          type="password"
          inputRef={confirmRef}
        />
      </Stack>
      <Stack spacing={2} sx={{ width: "100%", maxWidth: "300px" }}>
        <LoginButton type="submit">Sign Up</LoginButton>
        <Button
          sx={{ color: "#000000", textTransform: "none" }}
          onClick={handleLogin}
        >
          Already have an account? Sign In.
        </Button>
      </Stack>
    </Stack>
    </>
  );
}
