import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const Hero = () => {
  const [role, setRole] = useState("");
  const navigate = useNavigate();

  const handleRoleSelect = (selectedRole) => {
    setRole(selectedRole);
  };

  const handleContinue = () => {
    if (role) {
      navigate("/get-started", { state: { role } });
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-white">
      <div className="bg-[#4F00CE] text-white rounded-full px-4 py-2 mb-6">
        <h2 className="font-semibold">Intervue Poll</h2>
      </div>
      <h1 className="text-2xl font-bold mb-4">
        Welcome to the Live Polling System
      </h1>
      <p className="text-center text-gray-600 mb-8">
        Please select the role that best describes you to begin using the live
        polling system
      </p>
      <div className="flex space-x-4 mb-6">
        <div
          className={`border p-4 rounded-lg cursor-pointer transition duration-300 ease-in-out ${
            role === "Student"
              ? "border-[#7760DA] bg-[#D7D8FF]"
              : "border-[#E0E0E0]"
          }`}
          onClick={() => handleRoleSelect("Student")}
        >
          <h2 className="font-semibold">I’m a Student</h2>
          <p className="text-gray-500">
            Lorem Ipsum is simply dummy text of the printing and typesetting
            industry
          </p>
        </div>
        <div
          className={`border p-4 rounded-lg cursor-pointer transition duration-300 ease-in-out ${
            role === "Teacher"
              ? "border-[#7760DA] bg-[#D7D8FF]"
              : "border-[#E0E0E0]"
          }`}
          onClick={() => handleRoleSelect("Teacher")}
        >
          <h2 className="font-semibold">I’m a Teacher</h2>
          <p className="text-gray-500">
            Submit answers and view live poll results in real-time.
          </p>
        </div>
      </div>
      <button
        onClick={handleContinue}
        className={`bg-[#4F00CE] text-white py-2 px-4 rounded-lg transition duration-300 hover:bg-[#6121A4] ${
          !role ? "opacity-50 cursor-not-allowed" : ""
        }`}
        disabled={!role}
      >
        Continue
      </button>
    </div>
  );
};

export default Hero;
