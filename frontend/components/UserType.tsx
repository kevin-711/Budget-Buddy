"use client";
import { useRouter } from "next/navigation";
import { GraduationCap, Briefcase } from "lucide-react";
import { signup } from "@/api/api";

interface UserProps {
  name: string;
  email: string;
  pass: string;
  setErrorMessage: (msg: string) => void;
}

export default function UserType({ name, email, pass, setErrorMessage }: UserProps) {

  const router = useRouter();
  const handleSelect = (path: string) => {
    router.push(path);
  };

  const handleSignup = async function (profileType: string) {
    try {
      await signup(name, email, pass, profileType);
      handleSelect("/dashboard");
    } 
    catch (err: any) {
      console.log(err);

      if (err.message) {
        setErrorMessage(err.message);
      } else if (err?.errors) {
        setErrorMessage(err.errors[0]?.msg);
      } else {
        setErrorMessage("An unexpected error occurred.");
      }
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Wireframe Container */}
      <div className="bg-white border-4 border-gray-800 p-8">
        {/* Title */}
        <div className="text-center mb-8">
          <h1 className="text-2xl text-gray-800 mb-2">
            Select Your Profile Type
          </h1>
          <p className="text-gray-500">
            This helps us customize your experience
          </p>
        </div>

        {/* User Type Options */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Student Option */}
          <button
            onClick={() => handleSignup("University Students")}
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

          {/* Working Adult Option */}
          <button
            onClick={() => handleSignup("Working Adults")}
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

        {/* Skip Button */}
        <div className="mt-6 text-center">
          <button
            onClick={() => handleSelect("")}
            className="cursor-pointer text-gray-500 underline text-sm hover:text-gray-800"
          >
            Skip for now
          </button>
        </div>
      </div>
    </div>
  );
}
