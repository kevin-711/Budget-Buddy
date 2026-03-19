"use client";

import { Stack, Button, Typography, TextField, Divider } from "@mui/material";
import { styled } from "@mui/material/styles";
import { useRouter } from "next/navigation";
import Link from "next/link";
import GoogleIcon from "@mui/icons-material/Google";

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

const GoogleButton = styled(Button)(({ theme }) => ({
  ...theme.typography.button,
  padding: "10px",
  borderColor: theme.palette.grey[400],
  color: "#000000",
  textTransform: "none",
  "&:hover": {
    backgroundColor: theme.palette.grey[100],
    borderColor: theme.palette.grey[600],
  },
}));

export default function Login() {
  const emailRef = useRef<HTMLInputElement>(null);
  const passRef = useRef<HTMLInputElement>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const router = useRouter();

  const handleGoogleLogin = () => {
    const apiBaseUrl =
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
    window.location.href = `${apiBaseUrl}/api/auth/google`;
  };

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
      spacing={4}
    >
      <Stack spacing={0.5} sx={{ width: "100%" }}>
        <Title>Sign In</Title>
        {errorMessage && <Typography color="error">{errorMessage}</Typography>}
      </Stack>

      <Stack
        spacing={2}
        sx={{ width: "100%", maxWidth: "300px" }}
        component="form"
        onSubmit={handleSubmit}
      >
        <TextField size="medium" required label="Email" inputRef={emailRef} />
        <TextField
          size="medium"
          required
          label="Password"
          type="password"
          inputRef={passRef}
        />
        <LoginButton type="submit">Sign In</LoginButton>
      </Stack>

      {/* --- Google Login Section --- */}
      <Stack spacing={2} sx={{ width: "100%", maxWidth: "300px" }}>
        <Divider sx={{ width: "100%" }}>
          <Typography variant="body2" color="textSecondary">
            OR
          </Typography>
        </Divider>

        <GoogleButton
          variant="outlined"
          startIcon={<GoogleIcon />}
          onClick={handleGoogleLogin}
        >
          Sign in with Google
        </GoogleButton>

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
