"use client";

import { useRouter } from "next/navigation";
import { GraduationCap, Briefcase, AlertTriangle } from "lucide-react";
import { useState } from "react";
import Link from "next/link";
import { updateProfileType } from "@/api/api";
import { motion } from "framer-motion";

export default function UserType() {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState("");

  const handleSelect = async (profileType: string) => {
    try {
      setErrorMessage("");
      await updateProfileType(profileType);
      router.push("/dashboard");
    } catch (error) {
      setErrorMessage("Update failed. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-6 py-12 font-sans">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-4xl"
      >
        
        {/* Error Banner */}
        {errorMessage && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 bg-red-50 border-4 border-black p-4 flex items-center gap-4 shadow-[4px_4px_0px_rgba(0,0,0,1)]"
          >
            <div className="bg-black p-2">
              <AlertTriangle className="w-6 h-6 text-white" />
            </div>
            <div className="font-black uppercase tracking-widest text-black">
              {errorMessage}
            </div>
          </motion.div>
        )}

        <div className="bg-white border-4 border-black p-8 md:p-12 shadow-[12px_12px_0px_rgba(0,0,0,1)]">
          
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-black text-black uppercase tracking-tighter mb-4">
              Select your profile type
            </h1>
            <p className="text-gray-500 font-bold uppercase tracking-widest text-sm">
              This helps us customize your experience
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            
            {/* Student Button */}
            <motion.button
              whileHover={{ y: -4, boxShadow: "8px 8px 0px rgba(0,0,0,1)" }}
              whileTap={{ y: 0, boxShadow: "0px 0px 0px rgba(0,0,0,1)" }}
              onClick={() => handleSelect("University Students")}
              className="group cursor-pointer border-4 border-black bg-white p-6 transition-all text-center flex flex-col items-center justify-center min-h-[200px]"
            >
              <div className="mb-4 inline-flex p-3 bg-gray-50 group-hover:bg-black group-hover:text-white transition-colors">
                <GraduationCap className="w-8 h-8" />
              </div>
              <div>
                <div className="text-2xl font-black text-black uppercase tracking-tight mb-2">
                  Student
                </div>
                <div className="text-xs font-bold text-gray-500 uppercase tracking-wider leading-relaxed group-hover:text-black transition-colors">
                  Track tuition, textbooks, and student expenses.
                </div>
              </div>
            </motion.button>

            {/* Working Adult Button */}
            <motion.button
              whileHover={{ y: -4, boxShadow: "8px 8px 0px rgba(0,0,0,1)" }}
              whileTap={{ y: 0, boxShadow: "0px 0px 0px rgba(0,0,0,1)" }}
              onClick={() => handleSelect("Working Adults")}
              className="group cursor-pointer border-4 border-black bg-white p-6 transition-all text-center flex flex-col items-center justify-center min-h-[200px]"
            >
              <div className="mb-4 inline-flex p-3 bg-gray-50 group-hover:bg-black group-hover:text-white transition-colors">
                <Briefcase className="w-8 h-8" />
              </div>
              <div>
                <div className="text-2xl font-black text-black uppercase tracking-tight mb-2">
                  Working Adult
                </div>
                <div className="text-xs font-bold text-gray-500 uppercase tracking-wider leading-relaxed group-hover:text-black transition-colors">
                  Manage salary, investments, and career expenses.
                </div>
              </div>
            </motion.button>
          </div>

          <div className="mt-12 text-center border-t-4 border-black pt-8">
            <Link
              href="/dashboard"
              className="inline-block font-black uppercase tracking-widest text-sm text-gray-500 hover:text-black hover:bg-gray-100 px-6 py-3 border-2 border-transparent hover:border-black transition-all"
            >
              Skip for now →
            </Link>
          </div>

        </div>
      </motion.div>
    </div>
  );
}