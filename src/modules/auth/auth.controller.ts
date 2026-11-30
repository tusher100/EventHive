import type { Request, Response } from "express";
import { authService } from "./auth.service.js";

const signUpUser = async (req: Request, res: Response) => {
  try {
    const result = await authService.signupUserIntoDB(req.body);

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: result.rows[0],
    });
  } catch (error: any) {
    if (
      error?.message === "Name, email, and password are required" ||
      error?.message === "Role must be attendee or organizer" ||
      error?.message === "Invalid email format"
    ) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    if (error?.message === "Email already registered") {
      return res.status(409).json({
        success: false,
        message: error.message,
      });
    }

    res.status(500).json({
      success: false,
      message: error?.message,
      error: error,
    });
  }
};

const loginUser = async (req: Request, res: Response) => {
  try {
    const result = await authService.loginUserIntoDB(req.body);

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: result,
    });
  } catch (error: any) {
       if (error?.message === "Email and password are required") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }
    if (error?.message === "Invalid email or password!!") {
      return res.status(401).json({
        success: false,
        message: error.message,
      });
    }
    res.status(500).json({
      success: false,
      message: error?.message || "Internal Server Error",
    });
  }
};

export const authController = {
  signUpUser,
  loginUser,
};
