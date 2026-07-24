import { Request, Response } from "express";
import {
  registerUser,
  loginUser,
} from "../services/auth.service";

export const register = async (
  req: Request,
  res: Response
) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email, and password are required",
      });
    }

    const result = await registerUser(
      name,
      email,
      password
    );

    res.status(201).json({
      success: true,
      data: result,
    });
  } catch (err: any) {
    console.error("Register error:", err);
    res.status(400).json({
      success: false,
      message: err.message || "Registration failed",
    });
  }
};

export const login = async (
  req: Request,
  res: Response
) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const result = await loginUser(
      email,
      password
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err: any) {
    console.error("Login error:", err);
    res.status(401).json({
      success: false,
      message: err.message || "Invalid credentials",
    });
  }
};