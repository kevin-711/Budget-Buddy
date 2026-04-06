"use client";

import Link from "next/link";
import { User, Mail, UserCircle, ShieldAlert, Fingerprint } from "lucide-react";
import { getUser } from "@/api/api";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Typography } from "@mui/material";
import { styled } from "@mui/material/styles";

const Title = styled(Typography)(({ theme }) => ({
  ...theme.typography.h2,
}));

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
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <div className="bg-red-50 border-4 border-black p-8 shadow-[8px_8px_0px_rgba(0,0,0,1)] max-w-md w-full text-center">
          <ShieldAlert className="w-16 h-16 text-black mx-auto mb-4" />
          <h2 className="text-2xl font-black uppercase tracking-tight mb-2">Access Denied</h2>
          <p className="text-black font-bold">{error}</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6">
        <Fingerprint className="w-16 h-16 text-black animate-pulse mb-4" />
        <div className="text-2xl font-black uppercase tracking-widest text-black animate-pulse">
          Verifying Identity...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 font-sans pb-20">
      <div className="max-w-4xl mx-auto px-6 py-12">
        
        {/* Header Section */}
        <div className="mb-10 text-center md:text-left">
          <Title>User Profile</Title>
        </div>

        {/* Main Card */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white border-4 border-black p-8 md:p-12 mb-12 shadow-[8px_8px_0px_rgba(0,0,0,1)]"
        >
          <div className="space-y-6">
            
            {/* Identity Block */}
            <div className="border-2 border-black p-6 hover:bg-gray-50 transition-colors">
              <div className="flex items-center gap-3 mb-2 text-gray-500 text-sm font-black uppercase tracking-widest">
                <User className="w-5 h-5 text-black" />
                Full Name
              </div>
              <div className="text-2xl md:text-2xl text-black font-black tracking-tight">
                {user.username}
              </div>
            </div>

            <div className="border-2 border-black p-6 hover:bg-gray-50 transition-colors">
              <div className="flex items-center gap-3 mb-2 text-gray-500 text-sm font-black uppercase tracking-widest">
                <Mail className="w-5 h-5 text-black" />
                Email Address
              </div>
              <div className="text-2xl md:text-2xl text-black font-black tracking-tight truncate">
                {user.email}
              </div>
            </div>

            <div className="border-2 border-black p-6 hover:bg-gray-50 transition-colors">
              <div className="flex items-center gap-3 mb-2 text-gray-400 text-sm font-black uppercase tracking-widest">
                <UserCircle className="w-5 h-5 text-black" />
                Profile Type
              </div>
              <div className="text-2xl md:text-2xl text-black font-black tracking-tight">
                {user.profileType}
              </div>
            </div>

          </div>
        </motion.div>

        {/* Action Buttons */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="flex flex-col md:flex-row justify-center gap-6"
        >
          <Link
            href="/usertype"
            className="text-center border-4 border-black bg-black text-white px-8 py-4 font-black uppercase tracking-widest hover:-translate-y-1 hover:shadow-[6px_6px_0px_rgba(0,0,0,1)] active:translate-y-0 active:shadow-none transition-all"
          >
            Change Profile Type
          </Link>

          <Link
            href="/dashboard"
            className="text-center border-4 border-black bg-white text-black px-8 py-4 font-black uppercase tracking-widest hover:-translate-y-1 hover:shadow-[6px_6px_0px_rgba(0,0,0,1)] active:translate-y-0 active:shadow-none transition-all"
          >
            Back to Dashboard
          </Link>
        </motion.div>
        
      </div>
    </div>
  );
}