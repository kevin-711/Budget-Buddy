"use client";
import { useRouter } from "next/navigation";
import { GraduationCap, Briefcase } from "lucide-react";
import { useState } from "react";
import Link from "next/link";
import { updateProfileType } from "@/api/api";

export default function UserType() {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState("");
  //skip for now -> dashboard with Link
  //
  const handleSelect = async (profileType: string) => {
    try {
      setErrorMessage("");
      await updateProfileType(profileType);
      router.push("/dashboard");
    } catch (error) {
      setErrorMessage("update failed"); // now this is not working
    }
  };
  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="bg-white border-4 border-gray-800 p-8">
        <div className="text-center mb-8">
          <h1 className="text-2xl text-gray-800 mb-2">
            Select Your Profile Type
          </h1>
          <p className="text-gray-500">
            This helps us customize your experience
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            onClick={() => handleSelect("University Students")}
            className="cursor-pointer border-4 border-gray-400 p-4 hover:border-gray-800 hover:bg-gray-50 transition-all"
          >
            <div className="flex flex-col items-center text-center">
              <div className="mb-3 border-2 border-gray-400 p-3 rounded-full">
                <GraduationCap className="w-8 h-8 text-gray-600" />
              </div>
              <div className="text-lg text-gray-800 mb-2">STUDENT</div>
              <div className="text-xs text-gray-500">
                Track tuition, textbooks, and student expenses
              </div>
            </div>
          </button>

          <button
            onClick={() => handleSelect("Working Adults")}
            className="cursor-pointer border-4 border-gray-400 p-4 hover:border-gray-800 hover:bg-gray-50 transition-all"
          >
            <div className="flex flex-col items-center text-center">
              <div className="mb-4 border-2 border-gray-400 p-3 rounded-full">
                <Briefcase className="w-8 h-8 text-gray-600" />
              </div>
              <div className="text-lg text-gray-800 mb-1">WORKING ADULT</div>
              <div className="text-xs text-gray-500">
                Manage salary, investments, and career expenses
              </div>
            </div>
          </button>
        </div>
        <div className="mt-6 text-center">
          <Link
            href="/dashboard"
            className="cursor-pointer text-gray-500 underline text-sm hover:text-gray-800"
          >
            Skip for now
          </Link>
        </div>
      </div>
    </div>
  );
}
