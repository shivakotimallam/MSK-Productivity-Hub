import api from "./api";

export type CalendarEvent = {
  id: string;
  title: string;
  description: string | null;
  startDate: string;
  endDate: string;
  time: string | null;
  category: string;
  priority: string;
  recurrence: string;
  reminder: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string | null;
  userId: string;
};

export type CreateEventData = {
  title: string;
  description?: string;
  startDate: string;
  endDate: string;
  time?: string;
  category?: string;
  priority?: string;
  recurrence?: string;
  reminder?: string;
  notes?: string;
};

export type UpdateEventData = {
  title?: string;
  description?: string;
  startDate?: string;
  endDate?: string;
  time?: string;
  category?: string;
  priority?: string;
  recurrence?: string;
  reminder?: string;
  notes?: string;
};

export const eventService = {
  getAllEvents: async (): Promise<CalendarEvent[]> => {
    const response = await api.get("/events");
    return response.data.data;
  },

  getEventById: async (id: string): Promise<CalendarEvent> => {
    const response = await api.get(`/events/${id}`);
    return response.data.data;
  },

  createEvent: async (data: CreateEventData): Promise<CalendarEvent> => {
    const response = await api.post("/events", data);
    return response.data.data;
  },

  updateEvent: async (id: string, data: UpdateEventData): Promise<CalendarEvent> => {
    const response = await api.put(`/events/${id}`, data);
    return response.data.data;
  },

  deleteEvent: async (id: string): Promise<{ message: string }> => {
    const response = await api.delete(`/events/${id}`);
    return response.data.data;
  },
};
