import dotenv from "dotenv";
dotenv.config();

import express from "express";
import connectDb from "./config/db.js";
import cookieParser from "cookie-parser";
import cors from "cors";

import authRouter from "./routes/auth.routes.js";
import userRouter from "./routes/user.routes.js";
import callGemini from "./gemini.js";

const app = express();

/* ---------- MIDDLEWARES (Order is Important) ---------- */
app.use(cookieParser()); // ✅ Sabse pehle cookie-parser rakho

app.use(
  cors({
    // Allow frontend dev servers on 5173 and 5174; prefer env-var if provided
    origin: (origin, callback) => {
      const allowed = [
        process.env.FRONTEND_URL || "http://localhost:5173",
        "http://localhost:5174",
        // support 127.0.0.1 variants (vite/dev servers sometimes use this)
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174",
      ];

      // If no origin (e.g., server-to-server or curl), allow
      if (!origin) return callback(null, true);

      // allow when origin is exactly one of the allowed
      if (allowed.indexOf(origin) !== -1) {
        return callback(null, true);
      }

      // In development, be a bit more permissive and reflect the origin
      if (process.env.NODE_ENV !== "production") {
        return callback(null, true);
      }

      return callback(new Error("CORS policy: This origin is not allowed"));
    },
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/* ---------- ROUTES ---------- */
app.use("/api/auth", authRouter);
app.use("/api/user", userRouter);

/* ---------- GEMINI PROMPT ENDPOINT ---------- */
app.get("/", async (req, res) => {
  const prompt = req.query.prompt;

  if (!prompt) {
    return res.send("Backend running successfully 🚀 — add ?prompt=your+question to call Gemini");
  }

  // No explicit GEMINI API key check here — `callGemini` will fallback to
  // a mock response when credentials are missing so the endpoint always
  // returns an answer during local development.

  try {
    const geminiResult = await callGemini(prompt);
    // If the adapter returned a textual reply, send plain text so the UI
    // (or a direct browser visit) shows a natural assistant response
    // instead of a JSON blob.
    if (geminiResult && typeof geminiResult.reply === "string") {
      return res.send(geminiResult.reply);
    }
    // Otherwise, return the full JSON shape for programmatic clients.
    return res.json(geminiResult);
  } catch (error) {
    console.error('Gemini call failed:', error.message);
    return res.status(500).json({ success: false, error: error.message });
  }
});

/* ---------- SERVER ---------- */
const PORT = process.env.PORT || 8000;

const startServer = async () => {
  try {
    await connectDb();
  } catch (error) {
    console.error("DB connection error:", error.message || error);
    if (process.env.START_WITHOUT_DB === "true") {
      console.warn("Continuing without DB because START_WITHOUT_DB=true");
    } else {
      console.error("❌ Server failed to start:", error.message || error);
      return;
    }
  }

  // ✅ "0.0.0.0" use karne se connection refused errors nahi aate
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`✅ Server started on port ${PORT}`);
  });
};

startServer();