"use client";

import { Stack, Button, Typography, TextField } from "@mui/material";
import { styled } from "@mui/material/styles";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { signup } from "../../api/api";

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

  const handleLogin = function () {
    router.push("/login");
  };

  const handleHome = function () {
    router.push("/dashboard");
  };

  const router = useRouter();

  const handleSubmit = async function (e: React.FormEvent<HTMLFormElement>) {
    try {
      e.preventDefault();

      const form = e.currentTarget;

      const submitButton = (e.nativeEvent as SubmitEvent)
        .submitter as HTMLButtonElement;
      const action = submitButton.value;
      const name = nameRef.current?.value || "";
      const email = emailRef.current?.value || "";
      const pass = passRef.current?.value || "";
      const confirm = confirmRef.current?.value || "";
      form.reset();
      if (pass === confirm) {
        await signup(name, email, pass);
        router.push("/dashboard");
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
  );
}
