import api from "./api";

export type Task = {
  id: string;
  title: string;
  description: string | null;
  dueDate: string | null;
  dueTime: string | null;
  priority: "LOW" | "MEDIUM" | "HIGH";
  status: "PENDING" | "COMPLETED";
  recurrence: "NONE" | "DAILY" | "WEEKLY" | "MONTHLY" | "YEARLY" | "CUSTOM";
  recurrenceDays: string | null;
  recurrenceDayOfMonth: number | null;
  recurrenceMonthOfYear: number | null;
  parentTaskId: string | null;
  createdAt: string;
  updatedAt: string;
  userId: string;
};

export type TaskOccurrence = {
  taskId: string;
  title: string;
  description: string | null;
  dueDate: string;
  dueTime: string | null;
  priority: "LOW" | "MEDIUM" | "HIGH";
  status: "PENDING" | "COMPLETED";
  completedAt: string | null;
  missed: boolean;
  isRecurring: boolean;
};

export type CreateTaskData = {
  title: string;
  description?: string;
  dueDate?: string;
  dueTime?: string;
  priority?: "LOW" | "MEDIUM" | "HIGH";
  recurrence?: "NONE" | "DAILY" | "WEEKLY" | "MONTHLY" | "YEARLY" | "CUSTOM";
  recurrenceDays?: string;
  recurrenceDayOfMonth?: number;
  recurrenceMonthOfYear?: number;
};

export type UpdateTaskData = {
  title?: string;
  description?: string;
  dueDate?: string;
  dueTime?: string;
  priority?: "LOW" | "MEDIUM" | "HIGH";
  status?: "PENDING" | "COMPLETED";
  recurrence?: "NONE" | "DAILY" | "WEEKLY" | "MONTHLY" | "YEARLY" | "CUSTOM";
  recurrenceDays?: string;
  recurrenceDayOfMonth?: number;
  recurrenceMonthOfYear?: number;
};

export const taskService = {
  getAllTasks: async (): Promise<Task[]> => {
    const response = await api.get("/tasks");
    return response.data.data;
  },

  getTodayTasks: async (): Promise<TaskOccurrence[]> => {
    const response = await api.get("/tasks/today");
    return response.data.data;
  },

  getTaskById: async (id: string): Promise<Task> => {
    const response = await api.get(`/tasks/${id}`);
    return response.data.data;
  },

  getTaskHistory: async (id: string): Promise<any[]> => {
    const response = await api.get(`/tasks/${id}/history`);
    return response.data.data;
  },

  getTasksForDateRange: async (startDate: string, endDate: string): Promise<Record<string, TaskOccurrence[]>> => {
    const response = await api.get("/tasks/range", {
      params: { startDate, endDate },
    });
    return response.data.data;
  },

  createTask: async (data: CreateTaskData): Promise<Task> => {
    const response = await api.post("/tasks", data);
    return response.data.data;
  },

  updateTask: async (id: string, data: UpdateTaskData): Promise<Task> => {
    const response = await api.put(`/tasks/${id}`, data);
    return response.data.data;
  },

  completeTask: async (id: string): Promise<{ message: string }> => {
    const response = await api.post(`/tasks/${id}/complete`);
    return response.data.data;
  },

  uncompleteTask: async (id: string): Promise<{ message: string }> => {
    const response = await api.post(`/tasks/${id}/uncomplete`);
    return response.data.data;
  },

  deleteTask: async (id: string): Promise<{ message: string }> => {
    const response = await api.delete(`/tasks/${id}`);
    return response.data.data;
  },
};
