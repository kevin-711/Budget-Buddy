"use client";

import Link from "next/link";
import { User, Mail, UserCircle } from "lucide-react";
import { getUser } from "@/api/api";
import { useEffect, useState } from "react";

export default function Profile() {
  type UserInfo = {
    username: string;
    email: string;
    profileType: string;
  };

  const [user, setUser] = useState<UserInfo | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const data = await getUser();
        setUser(data);
        console.log(user);
      } catch (error) {
        setError("Fetch failed, can't get user");
      }
    })();
  }, []);

  if (error) {
    return <div className="p-6 text-red-600">{error}</div>;
  }

  if (!user) {
    return <div className="p-6">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-100 py-10 px-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-semibold text-gray-800 mb-8 text-center">
          User Profile
        </h1>

        <div className="bg-white border-4 border-gray-800 p-8 mb-10">
          <div className="space-y-6">
            <div className="border-2 border-gray-400 p-6">
              <div className="flex items-center gap-3 mb-3 text-gray-500 text-sm">
                <User className="w-5 h-5" />
                FULL NAME
              </div>
              <div className="text-xl text-gray-800 font-medium">
                {user.username}
              </div>
            </div>

            <div className="border-2 border-gray-400 p-6">
              <div className="flex items-center gap-3 mb-3 text-gray-500 text-sm">
                <Mail className="w-5 h-5" />
                EMAIL ADDRESS
              </div>
              <div className="text-xl text-gray-800 font-medium">
                {user.email}
              </div>
            </div>

            <div className="border-2 border-gray-400 p-6">
              <div className="flex items-center gap-3 mb-3 text-gray-500 text-sm">
                <UserCircle className="w-5 h-5" />
                PROFILE TYPE
              </div>
              <div className="text-xl text-gray-800 font-medium">
                {user.profileType}
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-center gap-6">
          <Link
            href="/usertype"
            className="border-4 border-gray-800 bg-gray-800 text-white px-8 py-4 hover:bg-gray-700 transition-colors"
          >
            CHANGE PROFILE TYPE
          </Link>

          <Link
            href="/dashboard"
            className="border-4 border-gray-800 bg-white text-gray-800 px-8 py-4 hover:bg-gray-100 transition-colors"
          >
            BACK TO DASHBOARD
          </Link>
        </div>
      </div>
    </div>
  );
}
