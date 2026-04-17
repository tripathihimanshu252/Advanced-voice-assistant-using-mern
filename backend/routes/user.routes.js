import express from "express";
import isAuth from "../middlewares/isAuth.js";
import upload from "../middlewares/multer.js";
import {
  getUserProfile,
  updateAssistant
} from "../controllers/user.controllers.js";

const router = express.Router();

/* ================= USER ROUTES ================= */

// 👉 Get current logged-in user profile
router.get(
  "/current_user",
  isAuth,
  getUserProfile
);

// 👉 Update assistant name / image
router.put(
  "/update-assistant",
  isAuth,
  upload.single("assistantImage"),
  updateAssistant
);

export default router;