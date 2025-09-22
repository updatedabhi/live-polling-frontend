import React, { useState, useEffect } from "react";
import { io } from "socket.io-client";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import ParticipantsPopup from "./ParticipantsPopup";

const BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "https://live-poll-system-obm8.onrender.com/";

const TeacherLivePoll = () => {
  const { pollId } = useParams();
  const navigate = useNavigate();
  const [poll, setPoll] = useState(null);
  const [results, setResults] = useState([]);
  const [totalResponses, setTotalResponses] = useState(0);
  const [socket, setSocket] = useState(null);
  const [showPopup, setShowPopup] = useState(false);
  // console.log(BASE_URL);
  useEffect(() => {
    const token = localStorage.getItem("token");
    const newSocket = io(BASE_URL, {
      auth: { token },
    });
    setSocket(newSocket);

    newSocket.emit("teacher-ready");

    if (pollId) {
      newSocket.emit("join-poll-room", pollId);
      axios
        .get(`${BASE_URL}api/polls/${pollId}`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((res) => {
          setPoll(res.data.data);
        })
        .catch((err) => console.error("Error fetching poll:", err));
    }

    newSocket.on("answer-submitted", ({ results, totalResponses }) => {
      console.log(
        "TeacherLivePoll received answer-submitted:",
        results,
        totalResponses
      );
      setResults(results);
      setTotalResponses(totalResponses);
    });

    newSocket.on("poll-ended", ({ results, totalResponses }) => {
      setResults(results);
      setTotalResponses(totalResponses);
    });

    return () => {
      newSocket.disconnect();
    };
  }, [pollId]);

  if (!poll) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-white p-6">
        <h2 className="text-2xl font-semibold">
          Waiting for the poll to start...
        </h2>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center min-h-screen bg-white pt-16">
      {/* Top right poll history button */}
      <div className="absolute top-8 right-12">
        <button
          className="bg-[#6C63FF] text-white rounded-full px-6 py-2 shadow-md flex items-center gap-2"
          onClick={() => navigate("/poll-history")}
        >
          <svg
            width="20"
            height="20"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M8 17l4 4 4-4m-4-5v9"
            />
          </svg>
          View Poll History
        </button>
      </div>

      {/* Poll Card */}
      <div className="w-full max-w-md bg-white rounded-lg shadow-lg mt-8">
        <div className="bg-gray-700 text-white rounded-t-lg px-6 py-3 flex items-center">
          <span className="font-semibold text-lg">Question</span>
        </div>
        <div className="px-6 py-4">
          <h2 className="font-semibold text-base mb-4">{poll.question}</h2>
          {/* Poll Options */}
          <div className="space-y-3">
            {poll.options.map((opt, index) => {
              const result = results.find((r) => r.option === opt.text) || {
                count: 0,
                percentage: 0,
              };
              return (
                <div key={index} className="flex flex-col">
                  <div className="flex items-center">
                    <div className="bg-[#6C63FF] text-white rounded-full w-6 h-6 flex items-center justify-center mr-2">
                      <span className="font-bold text-sm">
                        {String.fromCharCode(65 + index)}
                      </span>
                    </div>
                    <span className="font-medium text-gray-800">
                      {opt.text}
                    </span>
                  </div>
                  <div className="relative w-full h-6 bg-gray-200 rounded-lg mt-2">
                    <div
                      className="absolute left-0 top-0 h-6 rounded-lg bg-[#6C63FF] flex items-center"
                      style={{ width: `${result.percentage}%` }}
                    >
                      <span className="text-white text-xs font-semibold ml-2">
                        {result.percentage}%
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Ask new question button */}
      <button
        className="bg-[#6C63FF] text-white rounded-full px-6 py-2 mt-8 shadow-md"
        onClick={async () => {
          try {
            const token = localStorage.getItem("token");
            await axios.delete(`${BASE_URL}api/polls/${poll._id}`, {
              headers: { Authorization: `Bearer ${token}` },
            });
            navigate("/poll-creation");
          } catch (err) {
            alert("Failed to delete poll. Please try again.");
          }
        }}
      >
        + Ask a new question
      </button>

      {/* Chat icon bottom right */}
      <div className="fixed bottom-8 right-12">
        <button
          className="bg-white border border-[#6C63FF] rounded-full p-2 shadow-md"
          onClick={() => setShowPopup(true)}
        >
          <svg
            width="32"
            height="32"
            fill="none"
            viewBox="0 0 24 24"
            stroke="#6C63FF"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"
            />
          </svg>
        </button>
        {showPopup && (
          <ParticipantsPopup
            pollId={poll._id}
            onClose={() => setShowPopup(false)}
            onKick={async (userId) => {
              try {
                const token = localStorage.getItem("token");
                await axios.post(
                  `${BASE_URL}api/polls/${poll._id}/kick`,
                  { userId },
                  {
                    headers: { Authorization: `Bearer ${token}` },
                  }
                );
                setShowPopup(false);
                alert("Participant kicked out successfully.");
              } catch (err) {
                alert("Failed to kick out participant.");
              }
            }}
          />
        )}
      </div>
    </div>
  );
};

export default TeacherLivePoll;
