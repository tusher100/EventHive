import { Router } from "express";
import { authController } from "./auth.controller";

const router = Router();

router.post("/signup", authController.signUpUser)
router.post("/login", authController.loginUser)
router.post("/refresh-token", authController.generateToken)

export const authRouter = router