import { Response } from "express";
import { AuthRequest } from "../middlewares/auth.middleware";
import {
  getTasks,
  getTodayTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  completeTask,
  uncompleteTask,
  getTaskCompletionHistory,
  getTasksForDateRangeService,
} from "../services/task.service";
import { calculateDailyStats } from "../services/dailyStats.service";

export const getAllTasks = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const tasks = await getTasks(userId);

    res.status(200).json({
      success: true,
      data: tasks,
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

export const getSingleTask = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { id } = req.params;
    const taskId = Array.isArray(id) ? id[0] : id;

    const task = await getTaskById(taskId, userId);

    res.status(200).json({
      success: true,
      data: task,
    });
  } catch (err: any) {
    res.status(404).json({
      success: false,
      message: err.message,
    });
  }
};

export const createNewTask = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { title, description, dueDate, dueTime, priority, recurrence, recurrenceDays, recurrenceDayOfMonth, recurrenceMonthOfYear } = req.body;

    const task = await createTask(userId, title, description, dueDate, dueTime, priority, recurrence, recurrenceDays, recurrenceDayOfMonth, recurrenceMonthOfYear);

    res.status(201).json({
      success: true,
      data: task,
    });
  } catch (err: any) {
    res.status(400).json({
      success: false,
      message: err.message,
    });
  }
};

export const updateExistingTask = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { id } = req.params;
    const taskId = Array.isArray(id) ? id[0] : id;
    const { title, description, dueDate, priority, status } = req.body;

    const task = await updateTask(taskId, userId, title, description, dueDate, priority, status);

    // Recalculate daily stats when task status changes
    if (status) {
      await calculateDailyStats(userId);
    }

    res.status(200).json({
      success: true,
      data: task,
    });
  } catch (err: any) {
    res.status(400).json({
      success: false,
      message: err.message,
    });
  }
};

export const deleteExistingTask = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { id } = req.params;
    const taskId = Array.isArray(id) ? id[0] : id;

    const result = await deleteTask(taskId, userId);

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

export const getTodayTasksController = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const tasks = await getTodayTasks(userId);

    res.status(200).json({
      success: true,
      data: tasks,
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

export const completeTaskController = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { id } = req.params;
    const taskId = Array.isArray(id) ? id[0] : id;

    const result = await completeTask(taskId, userId);
    await calculateDailyStats(userId);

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

export const uncompleteTaskController = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { id } = req.params;
    const taskId = Array.isArray(id) ? id[0] : id;

    const result = await uncompleteTask(taskId, userId);
    await calculateDailyStats(userId);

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

export const getTaskHistoryController = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { id } = req.params;
    const taskId = Array.isArray(id) ? id[0] : id;

    const history = await getTaskCompletionHistory(taskId, userId);

    res.status(200).json({
      success: true,
      data: history,
    });
  } catch (err: any) {
    res.status(404).json({
      success: false,
      message: err.message,
    });
  }
};

export const getTasksForDateRangeController = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { startDate, endDate } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: "startDate and endDate are required",
      });
    }

    const tasksMap = await getTasksForDateRangeService(
      userId,
      new Date(startDate as string),
      new Date(endDate as string)
    );

    // Convert Map to object for JSON serialization
    const tasksObject = Object.fromEntries(tasksMap);

    res.status(200).json({
      success: true,
      data: tasksObject,
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};
