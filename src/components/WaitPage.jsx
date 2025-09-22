import { useNavigate } from "react-router-dom";
import React, { useState, useEffect } from "react";
import { io } from "socket.io-client";

const BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "https://live-poll-system-obm8.onrender.com/";
const socket = io(BASE_URL, {
  auth: { token: localStorage.getItem("token") },
});

const WaitPage = () => {
  const navigate = useNavigate();

  useEffect(() => {
    socket.on("poll-created", (poll) => {
      console.log("Poll created:", poll);
      navigate(`/poll-page/${poll._id}`, { state: poll });
    });

    return () => {
      socket.off("poll-created");
    };
  }, [navigate]);

  return (
    <div className="flex items-center justify-center min-h-screen">
      <h1 className="text-xl">Waiting for teacher to create a poll...</h1>
    </div>
  );
};

export default WaitPage;
