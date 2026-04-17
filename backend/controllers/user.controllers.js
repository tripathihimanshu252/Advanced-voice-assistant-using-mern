import User from "../models/user.model.js";
import { uploadOnCloudinary } from "../config/cloudinary.js";
/* ===============================
   GET CURRENT LOGGED IN USER
================================ */
export const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/* ===============================
   UPDATE ASSISTANT NAME & IMAGE
================================ */
export const updateAssistant = async (req, res) => {
  try {
    const { assistantName } = req.body;
    let assistantImage;

    // ✅ Check if a new image is uploaded
    if (req.file) {
      const uploadedImage = await uploadOnCloudinary(req.file.path);
      // uploadOnCloudinary returns the secure URL string
      assistantImage = uploadedImage;
    }

    // ✅ Update user
    const updatedUser = await User.findByIdAndUpdate(
      req.userId,
      {
        ...(assistantName && { assistantName }),
        ...(assistantImage && { assistantImage }),
      },
      { new: true }
    ).select("-password");

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      user: updatedUser,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
