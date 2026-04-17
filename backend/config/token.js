import jwt from "jsonwebtoken";

const genToken = (userId) => {
    try {
        // ensure a secret exists in dev, otherwise jwt.sign will throw
        const secret = process.env.JWT_SECRET || "dev_fallback_secret_change_me";
        if (!process.env.JWT_SECRET) {
            console.warn("Warning: JWT_SECRET not set. Using fallback secret (development only).");
        }

        // Include both `id` and `userId` for backward compatibility
        const token = jwt.sign({ id: userId, userId }, secret, {
            expiresIn: "10d",
        });
        return token;
    } catch (error) {
        console.error("Error generating token:", error.message);
        return null;
    }
};

export default genToken;
  