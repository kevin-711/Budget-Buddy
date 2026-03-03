"use client";
import Navbar from "@/components/Navbar";
import { useEffect } from "react";
import { getUser } from "@/api/api";

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  //here chceks auth for protected
  useEffect(() => {
    const loadUser = async () => {
      try {
        const data = await getUser();
      } catch {
        window.location.href = "/noAuth";
      }
    };
    loadUser();
  }, []);

  return <>{children}</>;
}
