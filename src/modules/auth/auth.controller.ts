import type { RequestHandler } from "express";
import { authService } from "./auth.service";

const registerUser: RequestHandler = async (req, res, next) => {
  try {
    const result = await authService.registerUserIntoDB(req.body);

    res.status(201).json({
      success: true,
      message: "User registered successfully!",
      data: result.rows[0],
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Something went wrong",
    });
  }
};

const loginUser: RequestHandler = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const { user, token } = await authService.loginUserIntoDB(email, password);

    res.status(201).json({
      success: true,
      message: "User Login successfully!",
      data: { user, token },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Something went wrong",
    });
  }
};

export const authController = {
  registerUser,
  loginUser,
};
