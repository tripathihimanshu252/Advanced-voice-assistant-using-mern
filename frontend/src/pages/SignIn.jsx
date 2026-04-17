import React, { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import bg from "../assets/authBg.png";
import { IoEye, IoEyeOff } from "react-icons/io5";
import axios from "axios";
import { UserDataContext } from "../context/UserContext";

function SignIn() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const navigate = useNavigate();

  // ✅ Context se serverUrl aur setUserData nikalna
  const { serverUrl, setUserData } = useContext(UserDataContext);

  const handleSignin = async (e) => {
    e.preventDefault();
    setErr("");

    try {
      console.log("🚀 Sending Signin request to:", `${serverUrl}/api/auth/signin`);

      const res = await axios.post(
        `${serverUrl}/api/auth/signin`,
        { email, password },
        { 
          withCredentials: true, // ✅ Cookies ko browser mein save karne ke liye mandatory hai
          headers: {
            "Content-Type": "application/json"
          }
        }
      );

      // ✅ Backend se aane wale user object ko store karna
      const user = res.data.user;
      setUserData(user);

      console.log("✅ Signin success. User Data:", user);

      // ✅ Refresh se bachne aur cookie set hone ke liye thoda wait
      setTimeout(() => {
        navigate("/");
      }, 500);

    } catch (error) {
      // ❌ Console mein error details check karein (improved)
      console.error("❌ Signin error details:", error?.response || error);
      setUserData(null);

      // Network errors vs backend response errors
      const isNetworkError =
        error?.message === "Network Error" ||
        (!error?.response && (error?.code === "ECONNABORTED" || error?.code === "ERR_NETWORK" || true));

      if (isNetworkError) {
        const msg = `Cannot reach backend at ${serverUrl}. Is the server running on port 8000?`;
        console.warn(msg);
        setErr(msg);
      } else {
        setErr(error?.response?.data?.message || "Signin failed. Check your connection.");
      }
    }
  };

  return (
    <div
      className="w-full min-h-screen bg-cover bg-center flex justify-center items-center"
      style={{ backgroundImage: `url(${bg})` }}
    >
      <form
        onSubmit={handleSignin}
        className="w-[90%] max-w-[420px] min-h-[520px]
        bg-[#00000083] backdrop-blur-md shadow-lg shadow-black
        flex flex-col items-center gap-[20px]
        px-[20px] pt-[40px]"
      >
        <h1 className="text-white text-[30px] font-semibold mb-[20px]">
          Sign In to <span className="text-blue-400">Virtual Assistant</span>
        </h1>

        {err && (
          <p className="text-red-400 text-[16px] text-center font-medium">{err}</p>
        )}

        {/* Email Input */}
        <input
          type="email"
          placeholder="Email"
          className="w-full h-[60px] outline-none border-2 border-white bg-transparent
          text-white placeholder-gray-300 px-[20px] rounded-full text-[18px]"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        {/* Password Input */}
        <div className="w-full h-[60px] border-2 border-white bg-transparent text-white rounded-full text-[18px] relative">
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            className="w-full h-full rounded-full outline-none bg-transparent
            placeholder-gray-300 px-[20px]"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {showPassword ? (
            <IoEyeOff
              className="absolute top-[18px] right-[20px] w-[25px] h-[25px] cursor-pointer"
              onClick={() => setShowPassword(false)}
            />
          ) : (
            <IoEye
              className="absolute top-[18px] right-[20px] w-[25px] h-[25px] cursor-pointer"
              onClick={() => setShowPassword(true)}
            />
          )}
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          className="min-w-[150px] h-[60px] mt-[20px] text-black
          font-semibold bg-white rounded-full text-[19px] hover:bg-gray-200 transition"
        >
          Sign In
        </button>

        <p
          className="text-white text-[18px] cursor-pointer mt-3"
          onClick={() => navigate("/signup")}
        >
          Don’t have an account?{" "}
          <span className="text-blue-400 hover:underline">Sign Up</span>
        </p>
      </form>
    </div>
  );
}

export default SignIn;