import express from "express";
import {
  registerUser,
  loginUser,
  logoutUser,
  getCurrentUser,
} from "../controller/authController.js";
import { checkBearerToken } from "../middleware/checkBearerToken.js";

const router = express.Router();

router.get("/", checkBearerToken)
router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/logout", logoutUser);
router.get("/me", getCurrentUser);

export default router;