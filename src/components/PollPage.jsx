import { useParams } from "react-router-dom";
import React, { useState, useEffect } from "react";
import axios from "axios";
import { useSocket } from "../SocketContext";

const BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "https://live-poll-system-obm8.onrender.com/";

const PollPage = () => {
  const { id } = useParams(); // Poll ID from URL
  const socket = useSocket();
  const token = localStorage.getItem("token");

  const [pollData, setPollData] = useState(() => {
    const stored = sessionStorage.getItem("currentPoll");
    return stored ? JSON.parse(stored) : null;
  });
  const [selectedOption, setSelectedOption] = useState(null);
  const [timer, setTimer] = useState(60);
  const [submitted, setSubmitted] = useState(false);
  const [results, setResults] = useState([]);

  // ---------------- SOCKET & BACKEND FETCH ----------------
  useEffect(() => {
    if (!socket) return;

    // Join poll room
    socket.emit("join-poll", id);

    // Handle when answers are submitted
    const handleAnswerSubmitted = ({ results }) => setResults(results);

    // Handle when poll ends
    const handlePollEnded = ({ results }) => setResults(results);

    // Handle when a new poll is created (teacher sends another one)
    const handlePollCreated = (poll) => {
      if (poll._id === id) {
        setPollData(poll);
        sessionStorage.setItem("currentPoll", JSON.stringify(poll));
        setTimer(poll.duration || 60); // reset timer
        setSubmitted(false);
        setSelectedOption(null);
        setResults([]);
      }
    };

    socket.on("answer-submitted", handleAnswerSubmitted);
    socket.on("poll-ended", handlePollEnded);
    socket.on("poll-created", handlePollCreated);

    // Fetch poll from backend if not already loaded
    if (!pollData) {
      axios
        .get(`${BASE_URL}api/polls/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((res) => {
          if (res.data?.data) {
            setPollData(res.data.data);
            sessionStorage.setItem(
              "currentPoll",
              JSON.stringify(res.data.data)
            );
            setTimer(res.data.data.duration || 60);
          }
        })
        .catch((err) => console.error("Failed to fetch poll:", err));
    }

    return () => {
      socket.off("answer-submitted", handleAnswerSubmitted);
      socket.off("poll-ended", handlePollEnded);
      socket.off("poll-created", handlePollCreated);
    };
  }, [id, socket, token, pollData]);

  // ---------------- TIMER ----------------
  useEffect(() => {
    if (timer > 0 && pollData && !submitted) {
      const countdown = setTimeout(() => setTimer((t) => t - 1), 1000);
      return () => clearTimeout(countdown);
    }
  }, [timer, pollData, submitted]);

  // ---------------- SUBMIT ANSWER ----------------
  const handleSubmit = async () => {
    if (selectedOption === null || submitted) return;

    try {
      await axios.post(
        `${BASE_URL}api/polls/submit`,
        { pollId: id, selectedOption },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setSubmitted(true);

      if (socket) {
        socket.emit("submit-answer", { pollId: id, selectedOption });
      }
    } catch (err) {
      console.error("Error submitting answer:", err.response?.data || err);
    }
  };

  if (!pollData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-white">
        <h1 className="text-2xl font-bold mb-4">
          Waiting for the Teacher to Ask Questions...
        </h1>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center min-h-screen bg-white pt-16">
      <div className="w-full max-w-md bg-white rounded-lg shadow-lg">
        <div className="flex items-center justify-between px-6 py-3 rounded-t-lg bg-gray-700">
          <span className="font-semibold text-lg text-white">Question 1</span>
          <span className="flex items-center gap-1 text-red-500 font-semibold">
            <svg
              width="18"
              height="18"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <circle
                cx="12"
                cy="12"
                r="10"
                stroke="#FF0000"
                strokeWidth="2"
                fill="none"
              />
              <path
                stroke="#FF0000"
                strokeWidth="2"
                strokeLinecap="round"
                d="M12 6v6l4 2"
              />
            </svg>
            00:{timer.toString().padStart(2, "0")}
          </span>
        </div>
        <div className="px-6 py-4">
          <h2 className="font-semibold text-base mb-4 text-left">
            {pollData.question}
          </h2>
          <div className="space-y-3">
            {pollData.options.map((opt, index) => (
              <label
                key={index}
                className={`flex items-center bg-white border rounded-lg px-4 py-2 cursor-pointer transition-all duration-200 ${
                  selectedOption === index
                    ? "border-[#6C63FF]"
                    : "border-gray-200"
                } ${submitted ? "opacity-60" : ""}`}
              >
                <input
                  type="radio"
                  name="poll-option"
                  checked={selectedOption === index}
                  onChange={() => setSelectedOption(index)}
                  disabled={submitted}
                  className="form-radio h-5 w-5 text-[#6C63FF] mr-3"
                />
                <span className="text-gray-800 font-medium">{opt.text}</span>
              </label>
            ))}
          </div>
          {!submitted && (
            <button
              className="bg-[#6C63FF] text-white rounded-full px-6 py-2 mt-6 float-right shadow-md"
              onClick={handleSubmit}
              disabled={selectedOption === null}
            >
              Submit
            </button>
          )}
          {submitted && results.length > 0 && (
            <div className="mt-6">
              <h3 className="font-semibold mb-2">Results:</h3>
              {results.map((res, idx) => (
                <p key={idx}>
                  {res.option}: {res.count} votes ({res.percentage}%)
                </p>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="fixed bottom-8 right-12">
        <button className="bg-white border border-[#6C63FF] rounded-full p-2 shadow-md">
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
      </div>
    </div>
  );
};

export default PollPage;
