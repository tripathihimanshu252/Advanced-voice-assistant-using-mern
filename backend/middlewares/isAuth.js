import jwt from "jsonwebtoken";

/* ===============================
   AUTHENTICATION MIDDLEWARE
================================ */
const isAuth = (req, res, next) => {
  try {
    // ✅ Cookie से token पढ़ो
    const token = req.cookies?.token;

    // 🔴 Validation: Check karo ki token string hai ya nahi
    if (!token || typeof token !== "string") {
      console.log("❌ No string token found in cookies");
      return res.status(401).json({
        success: false,
        message: "Unauthorized: Token not found or invalid format",
      });
    }

    // ✅ Token verify करो
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Support both payload shapes: { id } and { userId }
    req.userId = decoded?.id || decoded?.userId;

    // ✅ Proceed to next middleware/controller
    next();
  } catch (error) {
    // 🔴 Yahan error print hoga agar token galat hai
    console.error("❌ Auth middleware error:", error.message);
    
    return res.status(401).json({
      success: false,
      message: "Unauthorized: Your session has expired, please login again.",
    });
  }
};

export default isAuth;