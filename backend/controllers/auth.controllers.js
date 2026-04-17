import genToken from "../config/token.js";
import User from "../models/user.model.js";
import bcrypt from "bcryptjs";

/* ================== SIGNUP ================== */
export const signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // safe log of incoming signup attempt (mask password)
    const safeBody = { name, email, password: password ? "<masked>" : undefined };
    console.log("Signup attempt:", safeBody);

    // check if email already exists
    const existEmail = await User.findOne({ email });
    if (existEmail) {
      return res.status(400).json({ message: "Email already exists!" });
    }

    // password validation
    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters long!",
      });
    }

    // hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // create user
    const user = await User.create({
      username: name,
      email,
      password: hashedPassword,
    });

    // generate token
    const token = genToken(user._id);

    // ✅ FIXED COOKIE
    res.cookie("token", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: false,        // localhost
      path: "/",            // ✅ MOST IMPORTANT
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    const { password: _, ...userData } = user._doc;

    return res.status(201).json({
      success: true,
      user: userData,
    });
  } catch (error) {
    console.error("Signup error details:", error);
    // In development include stack for easier debugging
    const message = error?.message || "Internal server error";
    const payload = { message };
    if (process.env.NODE_ENV !== "production") payload.stack = error.stack;
    return res.status(500).json(payload);
  }
};

/* ================== SIGNIN ================== */
export const signin = async (req, res) => {
  try {
    const { email, password } = req.body;
    const safeBody = { email, password: password ? "<masked>" : undefined };
    console.log("Signin attempt:", safeBody);

    if (!email) {
      console.warn("Signin warning: email missing from request body");
      return res.status(400).json({ message: "Email is required" });
    }

    if (!password) {
      console.warn("Signin warning: password missing from request body");
      return res.status(400).json({ message: "Password is required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      console.log("Signin result: user not found for", email);
      return res.status(400).json({ message: "User does not exist!" });
    }

    // debug: do NOT log full password in production
    console.log("Signin: user found", { id: user._id.toString(), email: user.email });

    const isMatch = await bcrypt.compare(password, user.password);
    console.log("Signin: password match?", isMatch);
    if (!isMatch) {
      return res.status(400).json({ message: "Incorrect password!" });
    }

    const token = genToken(user._id);

    // ✅ FIXED COOKIE
    res.cookie("token", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: false,
      path: "/",            // ✅ MOST IMPORTANT
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    const { password: _, ...userData } = user._doc;

    return res.status(200).json({
      success: true,
      user: userData,
    });
  } catch (error) {
    console.error("Signin error details:", error);
    const message = error?.message || "Internal server error";
    const payload = { message };
    if (process.env.NODE_ENV !== "production") payload.stack = error.stack;
    return res.status(500).json(payload);
  }
};

/* ================== LOGOUT ================== */
export const logout = (req, res) => {
  res.clearCookie("token", {
    sameSite: "lax",
    secure: false,
    path: "/",            // ✅ IMPORTANT
  });

  return res.status(200).json({
    message: "Logged out successfully!",
  });
};