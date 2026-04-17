import React, { useState, useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { IoArrowBack } from "react-icons/io5";
import { UserDataContext } from "../context/UserContext";

const Customize2 = () => {
  const navigate = useNavigate();
  const {
    userData,
    selectedImage,
    updateAssistantName,
    logout,
  } = useContext(UserDataContext);

  const [assistantName, setAssistantName] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setAssistantName(userData?.assistantName || "Jarvis");
  }, [userData]);

  const handleFinish = async () => {
    if (!assistantName.trim()) {
      alert("Please enter assistant name");
      return;
    }

    try {
      setLoading(true);
      await updateAssistantName(assistantName); // ✅ only this
      alert("Assistant updated successfully 🎉");
      navigate("/");
    } catch (err) {
      console.error(err);
      alert("Failed to update assistant name");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/signin");
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="relative w-full h-screen bg-gray-900 text-white flex flex-col items-center justify-center px-4">

      {/* BACK */}
      <div
        onClick={() => navigate("/customize")}
        className="absolute top-6 left-6 w-12 h-12 flex items-center justify-center rounded-full bg-blue-500 cursor-pointer"
      >
        <IoArrowBack size={22} />
      </div>

      {/* LOGOUT */}
      <button
        onClick={handleLogout}
        className="absolute top-6 right-6 px-4 py-2 bg-red-500 rounded-lg"
      >
        Logout
      </button>

      <h1 className="text-3xl mb-6">Review Your Assistant</h1>

      <div className="bg-gray-800 p-6 rounded-xl text-center">
        <img
          src={selectedImage || "/assistant1.png"}
          className="w-32 h-32 rounded-full border-4 border-blue-500 mx-auto"
        />

        <input
          type="text"
          value={assistantName}
          onChange={(e) => setAssistantName(e.target.value)}
          className="mt-4 px-4 py-2 text-black rounded w-full"
        />
      </div>

      <button
        onClick={handleFinish}
        className="mt-6 px-10 py-3 bg-blue-500 rounded"
      >
        {loading ? "Saving..." : "Finish"}
      </button>
    </div>
  );
};

export default Customize2;