import prisma from "../config/prisma";
import type { Task } from "@prisma/client";

export interface TaskOccurrence {
  taskId: string;
  title: string;
  description: string | null;
  dueDate: Date;
  dueTime: string | null;
  priority: "LOW" | "MEDIUM" | "HIGH";
  status: "PENDING" | "COMPLETED";
  completedAt: Date | null;
  missed: boolean;
  isRecurring: boolean;
}

/**
 * Get all tasks for a specific date, including dynamically generated recurring occurrences
 */
export const getTasksForDate = async (userId: string, date: Date): Promise<TaskOccurrence[]> => {
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);
  
  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);

  // Get all base tasks (non-recurring or parent tasks)
  const baseTasks = await prisma.task.findMany({
    where: {
      userId,
      parentTaskId: null, // Only get parent tasks or non-recurring tasks
    },
    include: {
      completionLogs: {
        where: {
          date: startOfDay,
        },
      },
    },
  });

  const occurrences: TaskOccurrence[] = [];

  for (const task of baseTasks) {
    // Check if task should appear on this date
    if (shouldTaskOccurOnDate(task, date)) {
      const completionLog = task.completionLogs[0];
      
      occurrences.push({
        taskId: task.id,
        title: task.title,
        description: task.description,
        dueDate: startOfDay,
        dueTime: task.dueTime,
        priority: task.priority,
        status: completionLog?.completed ? "COMPLETED" : "PENDING",
        completedAt: completionLog?.completedAt || null,
        missed: completionLog?.missed || false,
        isRecurring: task.recurrence !== "NONE",
      });
    }
  }

  return occurrences;
};

/**
 * Check if a task should occur on a specific date based on its recurrence pattern
 */
const shouldTaskOccurOnDate = (task: Task, date: Date): boolean => {
  const taskDate = task.dueDate ? new Date(task.dueDate) : null;
  const targetDate = new Date(date);
  targetDate.setHours(0, 0, 0, 0);

  // Non-recurring task
  if (task.recurrence === "NONE") {
    if (!taskDate) return false;
    const comparisonDate = new Date(taskDate);
    comparisonDate.setHours(0, 0, 0, 0);
    return comparisonDate.getTime() === targetDate.getTime();
  }

  // Daily recurring task
  if (task.recurrence === "DAILY") {
    // Daily tasks appear every day after creation
    if (!taskDate) return false;
    const createdDate = new Date(taskDate);
    createdDate.setHours(0, 0, 0, 0);
    return targetDate >= createdDate;
  }

  // Weekly recurring task
  if (task.recurrence === "WEEKLY") {
    if (!taskDate) return false;
    const createdDate = new Date(taskDate);
    createdDate.setHours(0, 0, 0, 0);
    
    // Check if target date is on or after creation date
    if (targetDate < createdDate) return false;
    
    // Check if target day matches recurrence days
    const targetDay = targetDate.getDay(); // 0 = Sunday, 1 = Monday, etc.
    const recurrenceDays = task.recurrenceDays ? task.recurrenceDays.split(",").map(Number) : [targetDay];
    
    return recurrenceDays.includes(targetDay);
  }

  // Monthly recurring task
  if (task.recurrence === "MONTHLY") {
    if (!task.recurrenceDayOfMonth) return false;
    if (!taskDate) return false;
    
    const createdDate = new Date(taskDate);
    createdDate.setHours(0, 0, 0, 0);
    
    // Check if target date is on or after creation date
    if (targetDate < createdDate) return false;
    
    // Check if target date matches the day of month
    return targetDate.getDate() === task.recurrenceDayOfMonth;
  }

  // Yearly recurring task
  if (task.recurrence === "YEARLY") {
    if (!task.recurrenceMonthOfYear) return false;
    if (!taskDate) return false;
    
    const createdDate = new Date(taskDate);
    createdDate.setHours(0, 0, 0, 0);
    
    // Check if target date is on or after creation date
    if (targetDate < createdDate) return false;
    
    // Check if target date matches month and day of month
    return (
      targetDate.getMonth() + 1 === task.recurrenceMonthOfYear &&
      targetDate.getDate() === createdDate.getDate()
    );
  }

  // Custom recurrence (same as weekly for now)
  if (task.recurrence === "CUSTOM") {
    if (!taskDate) return false;
    const createdDate = new Date(taskDate);
    createdDate.setHours(0, 0, 0, 0);
    
    if (targetDate < createdDate) return false;
    
    const targetDay = targetDate.getDay();
    const recurrenceDays = task.recurrenceDays ? task.recurrenceDays.split(",").map(Number) : [];
    
    return recurrenceDays.includes(targetDay);
  }

  return false;
};

/**
 * Get tasks for a date range (for calendar view)
 */
export const getTasksForDateRange = async (
  userId: string,
  startDate: Date,
  endDate: Date
): Promise<Map<string, TaskOccurrence[]>> => {
  const result = new Map<string, TaskOccurrence[]>();
  
  const current = new Date(startDate);
  current.setHours(0, 0, 0, 0);
  
  const end = new Date(endDate);
  end.setHours(23, 59, 59, 999);

  while (current <= end) {
    const dateKey = current.toISOString().split("T")[0];
    const tasksForDay = await getTasksForDate(userId, new Date(current));
    result.set(dateKey, tasksForDay);
    
    current.setDate(current.getDate() + 1);
  }

  return result;
};

/**
 * Mark a task as completed for a specific date
 */
export const completeTaskForDate = async (
  taskId: string,
  userId: string,
  date: Date
): Promise<void> => {
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);

  // Create or update completion log
  await prisma.taskCompletionLog.upsert({
    where: {
      taskId_date: {
        taskId,
        date: startOfDay,
      },
    },
    update: {
      completed: true,
      completedAt: new Date(),
      missed: false,
    },
    create: {
      taskId,
      date: startOfDay,
      completed: true,
      completedAt: new Date(),
      missed: false,
    },
  });
};

/**
 * Mark a task as incomplete for a specific date
 */
export const uncompleteTaskForDate = async (
  taskId: string,
  userId: string,
  date: Date
): Promise<void> => {
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);

  await prisma.taskCompletionLog.updateMany({
    where: {
      taskId,
      date: startOfDay,
    },
    data: {
      completed: false,
      completedAt: null,
    },
  });
};

/**
 * Mark a task as missed for a specific date (for cleanup jobs)
 */
export const markTaskAsMissed = async (
  taskId: string,
  date: Date
): Promise<void> => {
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);

  await prisma.taskCompletionLog.upsert({
    where: {
      taskId_date: {
        taskId,
        date: startOfDay,
      },
    },
    update: {
      missed: true,
    },
    create: {
      taskId,
      date: startOfDay,
      completed: false,
      missed: true,
    },
  });
};

/**
 * Get task completion history
 */
export const getTaskHistory = async (taskId: string, userId: string) => {
  const task = await prisma.task.findFirst({
    where: {
      id: taskId,
      userId,
    },
    include: {
      completionLogs: {
        orderBy: {
          date: "desc",
        },
      },
    },
  });

  if (!task) {
    throw new Error("Task not found");
  }

  return task.completionLogs;
};
