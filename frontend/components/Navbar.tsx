"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { getUser } from "@/api/api"; 

export default function Navbar({ username }: { username: string }) {
  const pathname = usePathname();
  const [profileType, setProfileType] = useState<string>("");

  useEffect(() => {
    (async () => {
      try {
        const user = await getUser();
        if (user && user.profileType) {
          setProfileType(user.profileType);
        }
      } catch (error) {
        console.error("Failed to fetch user profile", error);
      }
    })();
  }, []);

  const linkStyle = (path: string) =>
    `px-4 py-2 border-2 ${
      pathname == path
        ? "bg-gray-800 text-white border-gray-800"
        : "border-gray-400 text-gray-600 hover:border-gray-800"
    }`;

  return (
    <div className="bg-white border-b-4 border-t-4 border-gray-800">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="text-xl text-gray-800">
            <span className="font-bold">{username}'s</span> Finance Tracker
          </div>

          <div className="flex gap-4">
            <Link href="/dashboard" className={linkStyle("/dashboard")}>
              Dashboard
            </Link>
            
            <Link href="/subscription" className={linkStyle("/subscription")}>
              Subscriptions
            </Link>

            <Link href="/budget" className={linkStyle("/budget")}>
              Budget
            </Link>

            <Link href="/expenses" className={linkStyle("/expenses")}>
              Expenses
            </Link>

            {(profileType === 'Student' || profileType === 'University Students') && (
              <Link href="/tuition" className={linkStyle("/tuition")}>
                Tuition
              </Link>
            )}

             {(profileType === 'Working Adults') && (
              <Link href="/income" className={linkStyle("/income")}>
                Income
              </Link>
            )}

            <Link href="/profile" className={linkStyle("/profile")}>
              Profile
            </Link>

            <Link href="/logout" className="px-4 py-2 border-2 border-gray-400">
              Logout
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}