import type { RequestHandler } from "express";
import { passwordHelper } from "../../utils/passwordHelper";
import { pool } from "../../config/db";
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

export const authController = {
  registerUser,
};
