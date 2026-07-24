import { Response } from "express";
import { AuthRequest } from "../middlewares/auth.middleware";
import {
  getHabits,
  getHabitById,
  createHabit,
  updateHabit,
  deleteHabit,
  toggleHabitLog,
} from "../services/habit.service";

export const getAllHabits = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const habits = await getHabits(userId);

    res.status(200).json({
      success: true,
      data: habits,
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

export const getSingleHabit = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { id } = req.params;
    const habitId = Array.isArray(id) ? id[0] : id;

    const habit = await getHabitById(habitId, userId);

    res.status(200).json({
      success: true,
      data: habit,
    });
  } catch (err: any) {
    res.status(404).json({
      success: false,
      message: err.message,
    });
  }
};

export const createNewHabit = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { title } = req.body;

    const habit = await createHabit(userId, title);

    res.status(201).json({
      success: true,
      data: habit,
    });
  } catch (err: any) {
    res.status(400).json({
      success: false,
      message: err.message,
    });
  }
};

export const updateExistingHabit = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { id } = req.params;
    const habitId = Array.isArray(id) ? id[0] : id;
    const { title, streak } = req.body;

    const habit = await updateHabit(habitId, userId, title, streak);

    res.status(200).json({
      success: true,
      data: habit,
    });
  } catch (err: any) {
    res.status(400).json({
      success: false,
      message: err.message,
    });
  }
};

export const deleteExistingHabit = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { id } = req.params;
    const habitId = Array.isArray(id) ? id[0] : id;

    const result = await deleteHabit(habitId, userId);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err: any) {
    res.status(404).json({
      success: false,
      message: err.message,
    });
  }
};

export const toggleHabitCompletion = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { id } = req.params;
    const habitId = Array.isArray(id) ? id[0] : id;
    const { date, completed } = req.body;

    const log = await toggleHabitLog(habitId, userId, date, completed);

    res.status(200).json({
      success: true,
      data: log,
    });
  } catch (err: any) {
    res.status(400).json({
      success: false,
      message: err.message,
    });
  }
};
