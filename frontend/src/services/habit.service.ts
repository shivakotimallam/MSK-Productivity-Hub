import api from "./api";

export type Habit = {
  id: string;
  title: string;
  streak: number;
  createdAt: string;
  updatedAt: string;
  userId: string;
  logs: HabitLog[];
};

export type HabitLog = {
  id: string;
  date: string;
  completed: boolean;
  habitId: string;
};

export type CreateHabitData = {
  title: string;
};

export type UpdateHabitData = {
  title?: string;
  streak?: number;
};

export const habitService = {
  getAllHabits: async (): Promise<Habit[]> => {
    const response = await api.get("/habits");
    return response.data.data;
  },

  getHabitById: async (id: string): Promise<Habit> => {
    const response = await api.get(`/habits/${id}`);
    return response.data.data;
  },

  createHabit: async (data: CreateHabitData): Promise<Habit> => {
    const response = await api.post("/habits", data);
    return response.data.data;
  },

  updateHabit: async (id: string, data: UpdateHabitData): Promise<Habit> => {
    const response = await api.put(`/habits/${id}`, data);
    return response.data.data;
  },

  deleteHabit: async (id: string): Promise<{ message: string }> => {
    const response = await api.delete(`/habits/${id}`);
    return response.data.data;
  },

  toggleHabit: async (id: string, date: string, completed: boolean): Promise<HabitLog> => {
    const response = await api.post(`/habits/${id}/toggle`, { date, completed });
    return response.data.data;
  },
};
