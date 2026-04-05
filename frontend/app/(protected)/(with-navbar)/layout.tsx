"use client";
import Navbar from "@/components/Navbar";
import { useEffect, useState } from "react";
import { getUser } from "@/api/api";

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [username, setUsername] = useState(null);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const data = await getUser();
        setUsername(data.username);
      } catch {
        window.location.href = "/noAuth";
      }
    };
    loadUser();
  }, []);
  if (!username) return null;

  return (
    <main>
      <Navbar username={username} />
      {children}
    </main>
  );
}
