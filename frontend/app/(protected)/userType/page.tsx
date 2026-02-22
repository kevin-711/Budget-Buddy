"use client";
import { useRouter } from "next/navigation";
import { GraduationCap, Briefcase } from "lucide-react";

export default function UserType() {
  const router = useRouter();
  const handleSelect = (path: string) => {
    router.push(path);
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-6">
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Student Option */}
          <button
            onClick={() => handleSelect("/dashboard")}
            className="border-4 border-gray-400 p-8 hover:border-gray-800 hover:bg-gray-50 transition-all"
          >
            <div className="flex flex-col items-center text-center">
              <div className="mb-4 border-2 border-gray-400 p-4 rounded-full">
                <GraduationCap className="w-12 h-12 text-gray-600" />
              </div>
              <div className="text-xl text-gray-800 mb-2">STUDENT</div>
              <div className="text-sm text-gray-500">
                Track tuition, textbooks, and student expenses
              </div>
            </div>
          </button>

          {/* Working Adult Option */}
          <button
            onClick={() => handleSelect("/dashboard")}
            className="border-4 border-gray-400 p-8 hover:border-gray-800 hover:bg-gray-50 transition-all"
          >
            <div className="flex flex-col items-center text-center">
              <div className="mb-4 border-2 border-gray-400 p-4 rounded-full">
                <Briefcase className="w-12 h-12 text-gray-600" />
              </div>
              <div className="text-xl text-gray-800 mb-2">WORKING ADULT</div>
              <div className="text-sm text-gray-500">
                Manage salary, investments, and career expenses
              </div>
            </div>
          </button>
        </div>

        {/* Skip Button */}
        <div className="mt-8 text-center">
          <button
            onClick={() => handleSelect("/dashboard")}
            className="text-gray-500 underline text-sm hover:text-gray-800"
          >
            Skip for now
          </button>
        </div>
      </div>
    </div>
  );
}
