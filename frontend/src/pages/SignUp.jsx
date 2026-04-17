import React, { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import bg from "../assets/authBg.png";
import { IoEye, IoEyeOff } from "react-icons/io5";
import axios from "axios";
import { UserDataContext } from "../context/UserContext";

function SignUp() {
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");

  const { serverUrl, setUserData } = useContext(UserDataContext);
  const navigate = useNavigate();

  const handleSignup = async (e) => {
    e.preventDefault();
    setErr("");

    try {
      console.log("🚀 Sending Signup request to:", `${serverUrl}/api/auth/signup`);
      const res = await axios.post(
        `${serverUrl}/api/auth/signup`,
        { name, email, password },
        { withCredentials: true } // ✅ cookie allow
      );

      // 🔥 MOST IMPORTANT FIX
      // ❌ setUserData(res.data)
      // ✅ ONLY USER OBJECT STORE
      setUserData(res.data.user);

      console.log("✅ Signup success:", res.data.user);

      // ✅ Signup ke baad signin page
      navigate("/signin");
    } catch (error) {
      console.error("❌ Signup error:", error?.response || error);
      setUserData(null);

      const isNetworkError =
        error?.message === "Network Error" ||
        (!error?.response && (error?.code === "ECONNABORTED" || error?.code === "ERR_NETWORK" || true));

      if (isNetworkError) {
        const msg = `Cannot reach backend at ${serverUrl}. Is the server running on port 8000?`;
        console.warn(msg);
        setErr(msg);
      } else {
        setErr(error?.response?.data?.message || error?.message || "Signup failed. Please try again.");
      }
    }
  };

  return (
    <div
      className="w-full min-h-screen bg-cover bg-center flex justify-center items-center"
      style={{ backgroundImage: `url(${bg})` }}
    >
      <form
        onSubmit={handleSignup}
        className="w-[90%] max-w-[420px] min-h-[550px]
        bg-[#00000083] backdrop-blur-md shadow-lg shadow-black
        flex flex-col items-center gap-[20px]
        px-[20px] pt-[40px]"
      >
        <h1 className="text-white text-[30px] font-semibold mb-[20px]">
          Register to <span className="text-blue-400">Virtual Assistant</span>
        </h1>

        {err && (
          <p className="text-red-400 text-[16px] text-center">{err}</p>
        )}

        {/* Name */}
        <input
          type="text"
          placeholder="Enter your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full h-[60px] outline-none border-2 border-white bg-transparent
          text-white placeholder-gray-300 px-[20px] rounded-full text-[18px]"
          required
        />

        {/* Email */}
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full h-[60px] outline-none border-2 border-white bg-transparent
          text-white placeholder-gray-300 px-[20px] rounded-full text-[18px]"
          required
        />

        {/* Password */}
        <div className="w-full h-[60px] border-2 border-white bg-transparent text-white rounded-full text-[18px] relative">
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full h-full rounded-full outline-none bg-transparent
            placeholder-gray-300 px-[20px]"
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

        {/* Submit */}
        <button
          type="submit"
          className="min-w-[150px] h-[60px] mt-[20px] text-black
          font-semibold bg-white rounded-full text-[19px]"
        >
          Sign Up
        </button>

        <p
          className="text-white text-[18px] cursor-pointer mt-3"
          onClick={() => navigate("/signin")}
        >
          Already have an account?{" "}
          <span className="text-blue-400">Sign In</span>
        </p>
      </form>
    </div>
  );
}

export default SignUp;