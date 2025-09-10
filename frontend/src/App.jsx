
import React from "react";
import { Routes, Route } from "react-router-dom";
import SimpleApp from "./pages/SimpleApp";
import "./App.css";

export default function App() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Routes>
        <Route path="/" element={<SimpleApp />} />
        <Route path="/session/:sessionId" element={<SimpleApp />} />
      </Routes>
    </div>
  );
}
