import type { RequestHandler } from "express";
import { authService } from "./auth.service";
import AppError from "../../errors/AppError";

const registerUser: RequestHandler = async (req, res, next) => {
  try {
    const result = await authService.registerUserIntoDB(req.body);
    res.status(201).json({
      success: true,
      message: "User registered successfully!",
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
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
    next(error);
  }
};

export const authController = {
  registerUser,
  loginUser,
};
