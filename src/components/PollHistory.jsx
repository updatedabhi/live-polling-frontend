import React, { useState, useEffect } from "react";
import axios from "axios";

const BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "https://live-poll-system-obm8.onrender.com/";

const PollHistory = () => {
  const [history, setHistory] = useState([]);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await axios.get(`${BASE_URL}api/polls/history`);
        setHistory(res.data.history || []);
      } catch (err) {
        console.error("Error fetching poll history:", err);
        setHistory([]);
      }
    };

    fetchHistory();
  }, []);

  return (
    <div className="min-h-screen bg-white px-8 py-12">
      <h1 className="text-2xl font-bold mb-8">
        View <span className="text-[#4F00CE]">Poll History</span>
      </h1>

      {history.length === 0 ? (
        <div className="text-gray-500">No poll history found.</div>
      ) : (
        <div className="space-y-8">
          {history.map((poll, idx) => (
            <div key={poll.pollId || idx} className="w-full max-w-xl mx-auto">
              <div className="mb-2 font-semibold text-lg">
                Question {idx + 1}
              </div>
              <div className="bg-gray-700 text-white rounded-t-lg px-6 py-3 flex items-center">
                <span className="font-semibold text-base">{poll.question}</span>
              </div>
              <div className="bg-white rounded-b-lg px-6 py-4 shadow-lg">
                <div className="space-y-3">
                  {poll.results?.map((opt, index) => (
                    <div key={index} className="flex flex-col">
                      <div className="flex items-center">
                        <div className="bg-[#6C63FF] text-white rounded-full w-6 h-6 flex items-center justify-center mr-2">
                          <span className="font-bold text-sm">
                            {String.fromCharCode(65 + index)}
                          </span>
                        </div>
                        <span className="font-medium text-gray-800">
                          {opt.option}
                        </span>
                      </div>
                      <div className="relative w-full h-6 bg-gray-200 rounded-lg mt-2">
                        <div
                          className="absolute left-0 top-0 h-6 rounded-lg bg-[#6C63FF] flex items-center"
                          style={{ width: `${opt.percentage}%` }}
                        >
                          <span className="text-white text-xs font-semibold ml-2">
                            {opt.percentage}%
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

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

export default PollHistory;
