import prisma from "../config/prisma";
import {
  getTasksForDate,
  getTasksForDateRange,
  completeTaskForDate,
  uncompleteTaskForDate,
  getTaskHistory,
} from "./recurrence.service";

export const getTasks = async (userId: string) => {
  const tasks = await prisma.task.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });

  return tasks;
};

/**
 * Get tasks for today (including recurring occurrences)
 */
export const getTodayTasks = async (userId: string) => {
  const today = new Date();
  return await getTasksForDate(userId, today);
};

export const getTaskById = async (taskId: string, userId: string) => {
  const task = await prisma.task.findFirst({
    where: {
      id: taskId,
      userId,
    },
  });

  if (!task) {
    throw new Error("Task not found");
  }

  return task;
};

export const createTask = async (
  userId: string,
  title: string,
  description?: string,
  dueDate?: string,
  dueTime?: string,
  priority?: "LOW" | "MEDIUM" | "HIGH",
  recurrence?: "NONE" | "DAILY" | "WEEKLY" | "MONTHLY" | "YEARLY" | "CUSTOM",
  recurrenceDays?: string,
  recurrenceDayOfMonth?: number,
  recurrenceMonthOfYear?: number
) => {
  const task = await prisma.task.create({
    data: {
      userId,
      title,
      description,
      dueDate: dueDate ? new Date(dueDate) : null,
      dueTime,
      priority: priority || "MEDIUM",
      status: "PENDING",
      recurrence: recurrence || "NONE",
      recurrenceDays: recurrenceDays || null,
      recurrenceDayOfMonth: recurrenceDayOfMonth || null,
      recurrenceMonthOfYear: recurrenceMonthOfYear || null,
    },
  });

  return task;
};

export const updateTask = async (
  taskId: string,
  userId: string,
  title?: string,
  description?: string,
  dueDate?: string,
  priority?: "LOW" | "MEDIUM" | "HIGH",
  status?: "PENDING" | "COMPLETED"
) => {
  const task = await prisma.task.findFirst({
    where: {
      id: taskId,
      userId,
    },
  });

  if (!task) {
    throw new Error("Task not found");
  }

  const updatedTask = await prisma.task.update({
    where: { id: taskId },
    data: {
      ...(title && { title }),
      ...(description !== undefined && { description }),
      ...(dueDate !== undefined && { dueDate: dueDate ? new Date(dueDate) : null }),
      ...(priority && { priority }),
      ...(status && { status }),
    },
  });

  return updatedTask;
};

/**
 * Complete a task for today (handles recurring tasks properly)
 */
export const completeTask = async (taskId: string, userId: string) => {
  const task = await prisma.task.findFirst({
    where: {
      id: taskId,
      userId,
    },
  });

  if (!task) {
    throw new Error("Task not found");
  }

  const today = new Date();
  await completeTaskForDate(taskId, userId, today);

  // For non-recurring tasks, also update the task status
  if (task.recurrence === "NONE") {
    await prisma.task.update({
      where: { id: taskId },
      data: { status: "COMPLETED" },
    });
  }

  return { message: "Task completed successfully" };
};

/**
 * Uncomplete a task for today (handles recurring tasks properly)
 */
export const uncompleteTask = async (taskId: string, userId: string) => {
  const task = await prisma.task.findFirst({
    where: {
      id: taskId,
      userId,
    },
  });

  if (!task) {
    throw new Error("Task not found");
  }

  const today = new Date();
  await uncompleteTaskForDate(taskId, userId, today);

  // For non-recurring tasks, also update the task status
  if (task.recurrence === "NONE") {
    await prisma.task.update({
      where: { id: taskId },
      data: { status: "PENDING" },
    });
  }

  return { message: "Task uncompleted successfully" };
};

export const deleteTask = async (taskId: string, userId: string) => {
  const task = await prisma.task.findFirst({
    where: {
      id: taskId,
      userId,
    },
  });

  if (!task) {
    throw new Error("Task not found");
  }

  await prisma.task.delete({
    where: { id: taskId },
  });

  return { message: "Task deleted successfully" };
};

/**
 * Get task completion history
 */
export const getTaskCompletionHistory = async (taskId: string, userId: string) => {
  return await getTaskHistory(taskId, userId);
};

/**
 * Get tasks for a date range (for calendar view)
 */
export const getTasksForDateRangeService = async (
  userId: string,
  startDate: Date,
  endDate: Date
) => {
  return await getTasksForDateRange(userId, startDate, endDate);
};
