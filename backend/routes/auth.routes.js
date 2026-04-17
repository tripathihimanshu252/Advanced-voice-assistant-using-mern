import express from "express";
import { signup, signin, logout } from "../controllers/auth.controllers.js";

const authRouter = express.Router();

authRouter.post("/signup", signup);
authRouter.post("/signin", signin);
// Support both GET and POST for logout (frontend uses POST)
authRouter.get("/logout", logout);
authRouter.post("/logout", logout);

export default authRouter;