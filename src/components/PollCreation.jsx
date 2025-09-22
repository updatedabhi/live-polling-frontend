import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useSocket } from "../SocketContext";
import React, { useState } from "react";

const BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "https://live-poll-system-obm8.onrender.com/";

const PollCreation = () => {
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState([
    { text: "", correct: false },
    { text: "", correct: false },
  ]);
  const [duration, setDuration] = useState(60);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const socket = useSocket();

  const handleOptionChange = (index, value) => {
    const newOptions = [...options];
    newOptions[index].text = value;
    setOptions(newOptions);
  };

  const toggleCorrect = (index) => {
    const newOptions = [...options];
    newOptions[index].correct = !newOptions[index].correct;
    setOptions(newOptions);
  };

  const handleAddOption = () => {
    setOptions([...options, { text: "", correct: false }]);
  };

  const handleSubmit = async () => {
    if (question.trim() === "") {
      setError("Question cannot be empty.");
      return;
    }

    const token = localStorage.getItem("token");

    try {
      const response = await axios.post(
        `${BASE_URL}api/polls/create`,
        { question, options, duration },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const poll = response.data.data;
      console.log("Poll created:", poll);

      if (socket) {
        socket.emit("poll-created", poll);
      }

      navigate(`/teacher-live-poll/${poll._id}`);
    } catch (err) {
      console.error("Error creating poll:", err.response?.data || err);
      setError("An error occurred while creating the poll.");
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-white p-6">
      <div className="bg-[#4F00CE] text-white rounded-full px-6 py-2 mb-6">
        <h2 className="text-lg font-semibold">Intervue Poll</h2>
      </div>
      <h1 className="text-3xl font-bold mb-4 text-center">Let’s Get Started</h1>
      <p className="text-center text-gray-600 mb-4">
        You can create and manage polls, ask questions, and monitor student
        responses in real-time.
      </p>

      <label className="text-gray-700 mb-2">Enter your question</label>
      <input
        type="text"
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        placeholder="Your question here"
        className="border border-gray-300 rounded-lg p-2 mb-4 w-full max-w-xl"
      />

      <label className="text-gray-700 mb-2">Duration</label>
      <select
        value={duration}
        onChange={(e) => setDuration(Number(e.target.value))}
        className="border border-gray-300 rounded-lg p-2 mb-4 w-full max-w-xl"
      >
        <option value={60}>60 seconds</option>
        <option value={120}>120 seconds</option>
        <option value={180}>180 seconds</option>
      </select>

      {error && <p className="text-red-500 mb-4">{error}</p>}

      {options.map((option, index) => (
        <div className="flex items-center mb-2 w-full max-w-xl" key={index}>
          <input
            type="text"
            value={option.text}
            onChange={(e) => handleOptionChange(index, e.target.value)}
            placeholder={`Option ${index + 1}`}
            className="border border-gray-300 rounded-lg p-2 w-3/4 mr-2"
          />
          <label className="inline-flex items-center">
            <input
              type="checkbox"
              checked={option.correct}
              onChange={() => toggleCorrect(index)}
            />
            <span className="ml-1 text-gray-700">Is it Correct?</span>
          </label>
        </div>
      ))}

      <button
        onClick={handleAddOption}
        className="bg-[#4F00CE] text-white py-2 px-4 rounded-lg mb-4 transition duration-300 hover:bg-[#6121A4]"
      >
        + Add More Option
      </button>

      <button
        onClick={handleSubmit}
        className="bg-[#4F00CE] text-white py-2 px-4 rounded-lg transition duration-300 hover:bg-[#6121A4]"
      >
        Ask Question
      </button>
    </div>
  );
};

export default PollCreation;
