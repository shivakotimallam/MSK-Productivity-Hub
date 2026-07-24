import api from "./api";

export type UserProfile = {
  id: string;
  name: string;
  email: string;
  mobile?: string;
  createdAt: string;
};

export const userService = {
  getProfile: async (): Promise<UserProfile> => {
    const response = await api.get("/user/profile");
    return response.data.data;
  },

  updateProfile: async (data: { name?: string; email?: string; mobile?: string }): Promise<UserProfile> => {
    const response = await api.put("/user/profile", data);
    return response.data.data;
  },

  changePassword: async (data: { currentPassword: string; newPassword: string }): Promise<{ message: string }> => {
    const response = await api.put("/user/password", data);
    return response.data.data;
  },

  resetStreak: async (data: { password: string }): Promise<{ message: string }> => {
    const response = await api.post("/user/reset-streak", data);
    return response.data.data;
  },

  getLiveStreak: async (): Promise<{
    currentStreak: number;
    completionRate: number;
    totalTasks: number;
    completedTasks: number;
    isAtRisk: boolean;
    willMaintainStreak: boolean;
    hasNoTasks: boolean;
    message: string;
  }> => {
    const response = await api.get("/user/streak/live");
    return response.data.data;
  },

  getStreakHistory: async (limit: number = 30): Promise<any[]> => {
    const response = await api.get("/user/streak/history", {
      params: { limit },
    });
    return response.data.data;
  },
};
