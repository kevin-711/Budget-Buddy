"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { signout } from "@/api/api";

export default function LogoutPage() {
  const [done, setDone] = useState(false);

  useEffect(() => {
    const doLogout = async () => {
      try {
        await signout();
      } catch (err) {
        console.error("Logout failed", err);
      } finally {
        setDone(true);
      }
    };

    doLogout();
  }, []);

  if (!done) {
    return (
      <div className="flex items-center justify-center h-screen">
        Logging out...
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-screen gap-4">
      <p>You have been logged out.</p>
      <Link
        href="/"
        className="px-4 py-2 border-2 border-gray-400 hover:border-gray-800"
      >
        Go to Home
      </Link>
    </div>
  );
}
