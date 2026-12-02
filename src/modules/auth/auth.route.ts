import { Router } from "express";
import { authController } from "./auth.controller";

const router = Router();

router.use("/signup", authController.registerUser);
router.use("/login", authController.loginUser);

export const authRouter = router;
