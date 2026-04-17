import React, { useRef, useContext } from "react";
import { RiImageAddLine } from "react-icons/ri";
import { IoArrowBack } from "react-icons/io5";
import { useNavigate } from "react-router-dom";
import Card from "../components/Card";

import image1 from "../assets/image1.png";
import image2 from "../assets/image2.jpg";
import image3 from "../assets/authBg.png";
import image4 from "../assets/image4.png";
import image5 from "../assets/image5.png";
import image6 from "../assets/image6.jpeg";
import image7 from "../assets/image7.jpeg";

import { UserDataContext } from "../context/UserContext";

const Customize = () => {
  const {
    frontendImage,
    setFrontendImage,
    backendImage,
    setBackendImage,
    selectedImage,
    setSelectedImage,
    userData,
    logout,
  } = useContext(UserDataContext);

  const navigate = useNavigate();
  const inputImage = useRef(null);

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setBackendImage(file);
    const imageURL = URL.createObjectURL(file);
    setFrontendImage(imageURL);
    setSelectedImage(imageURL);
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/signin");
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  return (
    <div className="relative w-full h-[100vh] bg-gradient-to-t from-black to-[#030335]">

      {/* BACK */}
      <div
        onClick={() => navigate("/")}
        className="absolute top-6 left-6 w-12 h-12 flex items-center justify-center rounded-full bg-blue-500 text-white cursor-pointer"
      >
        <IoArrowBack size={22} />
      </div>

      {/* HEADER */}
      <div className="w-full h-[100px] flex items-center justify-between px-10">
        <h1 className="text-4xl font-bold text-white">
          Customize Your Experience
        </h1>

        <button
          onClick={handleLogout}
          className="px-5 py-2 bg-red-600 hover:bg-red-500 text-white rounded-full"
        >
          Logout
        </button>
      </div>

      {/* USER NAME */}
      {userData?.username && (
        <div className="text-center text-white text-xl mb-6">
          Logged in as: <b>{userData.username}</b>
        </div>
      )}

      {/* CARDS */}
      <div className="w-full flex flex-wrap justify-center gap-6 px-6">
        <Card image={image1} />
        <Card image={image2} />
        <Card image={image3} />
        <Card image={image4} />
        <Card image={image5} />
        <Card image={image6} />
        <Card image={image7} />

        {/* UPLOAD */}
        <div
          onClick={() => inputImage.current.click()}
          className="w-[200px] h-[300px] bg-[#030326] border-2 border-blue-500 rounded-2xl flex items-center justify-center cursor-pointer"
        >
          {frontendImage ? (
            <img src={frontendImage} className="w-full h-full object-cover" />
          ) : (
            <RiImageAddLine className="w-12 h-12 text-blue-500" />
          )}
        </div>

        <input
          type="file"
          accept="image/*"
          hidden
          ref={inputImage}
          onChange={handleImage}
        />
      </div>

      {/* CONTINUE */}
      <div className="w-full flex justify-center mt-10">
        <button
          onClick={() => navigate("/customize2")}
          className="px-10 py-3 bg-blue-500 text-white rounded-full"
        >
          Continue
        </button>
      </div>
    </div>
  );
};

export default Customize;