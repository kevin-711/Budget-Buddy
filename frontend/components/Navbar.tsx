"use client";

import Link from "next/link";
import { signout } from "@/api/api";
//logout -> change to logout page -> handles logout
//Here fetch user that is in session ->
export default function Navbar() {
  return (
    <div className="bg-white border-b-4 border-gray-800">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* App Title */}
          <div className="text-xl text-gray-800 font-medium">
            Finance Tracker
          </div>

          {/* Navigation Links */}
          <div className="flex gap-4">
            <Link
              href="/dashboard"
              className="px-4 py-2 border-2 border-gray-400 text-gray-600 hover:border-gray-800"
            >
              Dashboard
            </Link>

            <Link
              href="/subscription"
              className="px-4 py-2 border-2 border-gray-400 text-gray-600 hover:border-gray-800"
            >
              Subscriptions
            </Link>

            <Link
              href="/budget"
              className="px-4 py-2 border-2 border-gray-400 text-gray-600 hover:border-gray-800"
            >
              Budget
            </Link>

            <Link
              href="/userType"
              className="px-4 py-2 border-2 border-gray-400 text-gray-600 hover:border-gray-800"
            >
              Change Profile
            </Link>
            <Link
              href="/expenses"
              className="px-4 py-2 border-2 border-gray-400 text-gray-600 hover:border-gray-800"
            >
              Expenses
            </Link>
            <Link
              href="/logout"
              className="px-4 py-2 border-2 border-gray-400 text-gray-600 hover:border-gray-800"
            >
              Logout
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
