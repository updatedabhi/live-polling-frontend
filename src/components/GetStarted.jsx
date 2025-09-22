import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";

const GetStarted = () => {
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const role = location.state?.role;

  const BASE_URL =
    import.meta.env.VITE_API_BASE_URL || "http://localhost:4000/";

  const handleContinue = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await axios.post(
        `${BASE_URL}api/users/register`,
        { name, role },
        { withCredentials: true } // for cookie
      );

      console.log("User registered:", response.data);
      localStorage.setItem("token", response.data.token);

      if (role === "Teacher") {
        navigate("/poll-creation");
      }

      if (role === "Student") {
        try {
          const pollRes = await axios.get(`${BASE_URL}api/polls/latest`, {
            headers: { Authorization: `Bearer ${response.data.token}` },
          });

          if (pollRes.data?.data) {
            navigate(`/poll-page/${pollRes.data?.data._id}`, {
              state: pollRes.data.data,
            });
          } else {
            navigate("/wait-page");
          }
        } catch (err) {
          navigate("/wait-page");
        }
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-white">
      <div className="bg-[#4F00CE] text-white rounded-full px-4 py-2 mb-6">
        <h2 className="font-semibold">Intervue Poll</h2>
      </div>
      <h1 className="text-2xl font-bold mb-4">Let’s Get Started</h1>
      <input
        type="text"
        placeholder="Enter your Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="border border-gray-300 rounded-lg p-2 mb-4 w-1/2"
      />
      {error && <p className="text-red-500 mb-4">{error}</p>}
      <button
        className="bg-[#4F00CE] text-white py-2 px-4 rounded-lg"
        onClick={handleContinue}
        disabled={!name || loading}
      >
        {loading ? "Loading..." : "Continue"}
      </button>
    </div>
  );
};

export default GetStarted;
