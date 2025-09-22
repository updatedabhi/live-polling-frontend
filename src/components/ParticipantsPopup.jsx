import axios from "axios";
import React, { useState, useEffect } from "react";

const BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "https://live-poll-system-obm8.onrender.com/";

const ParticipantsPopup = ({ pollId, onClose, onKick }) => {
  const [participants, setParticipants] = useState([]);
  const token = localStorage.getItem("token");

  useEffect(() => {
    axios
      .get(`${BASE_URL}api/polls/${pollId}/participants`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        setParticipants(res.data.data || []);
      })
      .catch(() => setParticipants([]));
  }, [pollId, token]);

  return (
    <div className="fixed top-1/4 right-24 z-50 bg-white rounded-lg shadow-lg w-96">
      <div className="flex border-b">
        <button className="w-1/2 py-3 font-semibold text-gray-600 border-b-2 border-transparent">
          Chat
        </button>
        <button className="w-1/2 py-3 font-semibold text-[#4F00CE] border-b-2 border-[#4F00CE]">
          Participants
        </button>
      </div>
      <div className="p-4">
        <table className="w-full text-left">
          <thead>
            <tr>
              <th className="pb-2 text-gray-600 font-medium">Name</th>
              <th className="pb-2 text-gray-600 font-medium">Action</th>
            </tr>
          </thead>
          <tbody>
            {participants.map((user) => (
              <tr key={user._id} className="border-b last:border-b-0">
                <td className="py-2 font-semibold text-gray-800">
                  {user.name}
                </td>
                <td className="py-2">
                  <button
                    className="text-[#4F00CE] font-medium hover:underline"
                    onClick={() => onKick(user._id)}
                  >
                    Kick out
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button
        className="absolute top-2 right-2 text-gray-400 hover:text-gray-600 text-xl"
        onClick={onClose}
      >
        &times;
      </button>
    </div>
  );
};

export default ParticipantsPopup;
