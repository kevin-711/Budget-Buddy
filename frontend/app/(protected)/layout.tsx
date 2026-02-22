"use client";
import Navbar from "@/components/Navbar";
import { useEffect, useState } from "react";
import { getUsername } from "@/api/api";

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [username, setUsername] = useState(null);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const data = await getUsername();
        setUsername(data.username);
      } catch {
        window.location.href = "/noAuth";
      }
    };
    loadUser();
  }, []);
  if (!username) return null;

  return (
    <>
      <Navbar username={username} />
      {children}
    </>
  );
}
