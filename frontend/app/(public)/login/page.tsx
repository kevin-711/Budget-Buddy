"use client";

import { Stack, Button, Typography, TextField } from "@mui/material";
import { styled } from "@mui/material/styles";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { useRef, useState } from "react";
import { signin } from "@/api/api";

const Title = styled(Typography)(({ theme }) => ({
  ...theme.typography.h2,
}));

const LoginButton = styled(Button)(({ theme }) => ({
  ...theme.typography.h5,
  backgroundColor: "#000000",
  color: "#FFFFFF",
  "&:hover": {
    backgroundColor: theme.palette.grey[800],
  },
}));

export default function Login() {
  const emailRef = useRef<HTMLInputElement>(null);
  const passRef = useRef<HTMLInputElement>(null);
  const [errorMessage, setErrorMessage] = useState(""); //error msg
  const router = useRouter();

  const handleSubmit = async function (e: React.FormEvent<HTMLFormElement>) {
    try {
      e.preventDefault();
      setErrorMessage("");

      const form = e.currentTarget;
      const email = emailRef.current?.value || "";
      const pass = passRef.current?.value || "";

      await signin(email, pass);
      form.reset();
      router.push("/dashboard");
    } catch (err: any) {
      console.log(err);

      if (err.message) {
        setErrorMessage(err.message);
      } else if (err?.errors) {
        setErrorMessage(err.errors[0]?.msg);
      } else if (err?.error) {
        setErrorMessage(err.error);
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
        <Title>Sign In</Title>
        <Typography color="red">{errorMessage}</Typography>
      </Stack>
      <Stack spacing={2} sx={{ width: "100%", maxWidth: "300px" }}>
        <TextField size="medium" required label="Email" inputRef={emailRef} />
        <TextField
          size="medium"
          required
          label="Password"
          type="password"
          inputRef={passRef}
        />
      </Stack>
      <Stack spacing={2} sx={{ width: "100%", maxWidth: "300px" }}>
        <LoginButton type="submit">Sign In</LoginButton>
        <Link
          href="/register"
          className="text-black normal-case hover:text-gray-800"
        >
          Don't have an account? Register
        </Link>
      </Stack>
    </Stack>
  );
}
