"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getUser } from "@/api/api";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);

  // Navigate to dashboard if user is already logged in
  useEffect(() => {
    const checkAuth = async () => {
      try {
        await getUser();
        router.push("/dashboard");
      } catch (error) {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, [router]);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <main>
      <div className="flex flex-col items-center justify-center h-screen text-center space-y-20">
        <div>
          <h1 className="text-4xl font-bold">BudgetBuddy</h1>
          <p className="text-lg text-gray-600">Track your finances.</p>
        </div>

        <div className="flex flex-col w-full max-w-xs space-y-4">
          <Link
            href="/register"
            className="text-lg bg-black text-white py-3 rounded hover:bg-gray-800 transition"
          >
            Create Account
          </Link>

          <Link
            href="/login"
            className="text-lg bg-black text-white py-3 rounded hover:bg-gray-800 transition"
          >
            Sign In
          </Link>
        </div>
      </div>
    </main>
  );
}
