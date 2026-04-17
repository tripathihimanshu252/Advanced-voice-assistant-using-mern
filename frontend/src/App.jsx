import React, { useContext } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import SignUp from "./pages/SignUp";
import SignIn from "./pages/SignIn";
import Customize from "./pages/Customize";
import Customize2 from "./pages/Customize2";
import Home from "./pages/Home";

import Voice from "./Voice"; // ✅ ADD THIS

import { UserDataContext } from "./context/UserContext";

function App() {
  const { userData, backendReachable } = useContext(UserDataContext);

  return (
    <>
      {!backendReachable && (
        <div className="w-full bg-yellow-300 text-black text-center py-2">
          Backend unreachable — please start the backend on port 8000.
        </div>
      )}

      {/* ✅ Voice Assistant Button (global) */}
      <div className="fixed bottom-5 right-5 z-50">
        <Voice />
      </div>

      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/signup" element={<SignUp />} />
        <Route path="/signin" element={<SignIn />} />

        <Route path="/customize" element={<Customize />} />
        <Route path="/customize2" element={<Customize2 />} />

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </>
  );
}

export default App;