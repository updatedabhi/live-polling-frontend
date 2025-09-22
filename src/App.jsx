import React from "react";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import Hero from "./components/Hero";
import GetStarted from "./components/GetStarted";
import PollCreation from "./components/PollCreation";
import PollPage from "./components/PollPage";
import WaitPage from "./components/WaitPage";
import TeacherLivePoll from "./components/TeacherLivePoll";
import PollHistory from "./components/PollHistory";
import { SocketProvider } from "./SocketContext";

const App = () => {
  return (
    <SocketProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Hero />} />
          <Route path="/get-started" element={<GetStarted />} />
          <Route path="/poll-creation" element={<PollCreation />} />
          <Route path="/poll-page/:id" element={<PollPage />} />
          <Route
            path="/teacher-live-poll/:pollId"
            element={<TeacherLivePoll />}
          />
          <Route path="/poll-history" element={<PollHistory />} />
        </Routes>
      </Router>
    </SocketProvider>
  );
};

export default App;
