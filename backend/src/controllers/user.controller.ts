import { Response } from "express";
import { AuthRequest } from "../middlewares/auth.middleware";
import {
  getProfile,
  updateProfile,
  changePassword,
  resetStreak,
} from "../services/user.service";
import {
  getUserStreak,
  getLiveStreakPreview,
  getStreakHistory,
  evaluateYesterdayStreak,
} from "../services/dailyStats.service";

export const getUserProfile = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const userId = req.userId!;
    const user = await getProfile(userId);

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (err: any) {
    res.status(404).json({
      success: false,
      message: err.message,
    });
  }
};

export const updateUserProfile = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const userId = req.userId!;
    const { name, email, mobile } = req.body;

    const user = await updateProfile(userId, name, email, mobile);

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (err: any) {
    res.status(400).json({
      success: false,
      message: err.message,
    });
  }
};

export const updateUserPassword = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const userId = req.userId!;
    const { currentPassword, newPassword } = req.body;

    const result = await changePassword(userId, currentPassword, newPassword);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err: any) {
    res.status(400).json({
      success: false,
      message: err.message,
    });
  }
};

export const getUserStreakData = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const userId = req.userId!;
    
    // Evaluate yesterday's streak first (in case it wasn't finalized)
    await evaluateYesterdayStreak(userId);
    
    // Get current finalized streak
    const streak = await getUserStreak(userId);

    res.status(200).json({
      success: true,
      data: { streak },
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

export const getLiveStreakData = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const userId = req.userId!;
    
    // Evaluate yesterday's streak first
    await evaluateYesterdayStreak(userId);
    
    // Get live streak preview
    const liveData = await getLiveStreakPreview(userId);

    res.status(200).json({
      success: true,
      data: liveData,
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

export const getStreakHistoryData = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const userId = req.userId!;
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 30;
    
    const history = await getStreakHistory(userId, limit);

    res.status(200).json({
      success: true,
      data: history,
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

export const resetUserStreak = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const userId = req.userId!;
    const { password } = req.body;

    const result = await resetStreak(userId, password);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err: any) {
    res.status(400).json({
      success: false,
      message: err.message,
    });
  }
};
