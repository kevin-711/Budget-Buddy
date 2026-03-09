"use client";

import Link from "next/link";

export default function Home() {
  return (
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
  );
}
