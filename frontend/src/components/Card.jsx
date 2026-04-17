import React, { useContext } from "react";
import { UserDataContext } from "../context/UserContext";

const Card = ({ image }) => {
  const context = useContext(UserDataContext);

  // 🛑 Safety check (VERY IMPORTANT)
  if (!context) {
    console.error("UserDataContext not found");
    return null;
  }

  const {
    setSelectedImage,
    setBackendImage,
    setFrontendImage,
  } = context;

  const handleClick = () => {
    if (!image) return;

    // 🔍 Debug
    console.log("Image selected 👉", image);

    setSelectedImage && setSelectedImage(image);
    setBackendImage && setBackendImage(image);
    setFrontendImage && setFrontendImage(image);
  };

  return (
    <div
      className="w-[200px] h-[300px] bg-[#030326] border-2 border-blue-500 rounded-2xl
                 transition-transform duration-300 ease-in-out
                 hover:scale-105 hover:shadow-xl hover:border-blue-300 cursor-pointer
                 flex items-center justify-center"
      onClick={handleClick}
    >
      {image ? (
        <img
          src={image}
          alt="card"
          className="h-full w-full object-cover rounded-2xl"
        />
      ) : (
        <p className="text-white text-sm">No image</p>
      )}
    </div>
  );
};

export default Card;