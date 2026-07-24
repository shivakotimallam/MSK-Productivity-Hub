import type { CalendarEvent } from "../services/event.service";

export type RecurrenceType = "NONE" | "DAILY" | "WEEKLY" | "MONTHLY" | "YEARLY";

export const generateRecurringEvents = (
  baseEvent: CalendarEvent,
  startDate: Date,
  endDate: Date
): CalendarEvent[] => {
  const events: CalendarEvent[] = [];
  const { recurrence } = baseEvent;

  if (recurrence === "NONE") {
    return [baseEvent];
  }

  const currentDate = new Date(startDate);
  const end = new Date(endDate);

  while (currentDate <= end) {
    const eventDate = new Date(currentDate);
    const event: CalendarEvent = {
      ...baseEvent,
      startDate: eventDate.toISOString(),
      endDate: eventDate.toISOString(),
    };

    events.push(event);

    // Move to next occurrence based on recurrence type
    switch (recurrence) {
      case "DAILY":
        currentDate.setDate(currentDate.getDate() + 1);
        break;
      case "WEEKLY":
        currentDate.setDate(currentDate.getDate() + 7);
        break;
      case "MONTHLY":
        currentDate.setMonth(currentDate.getMonth() + 1);
        break;
      case "YEARLY":
        currentDate.setFullYear(currentDate.getFullYear() + 1);
        break;
    }
  }

  return events;
};

export const isRecurringEvent = (event: CalendarEvent): boolean => {
  return event.recurrence !== "NONE";
};

export const getRecurrenceLabel = (recurrence: string): string => {
  const labels: Record<string, string> = {
    NONE: "Once",
    DAILY: "Daily",
    WEEKLY: "Weekly",
    MONTHLY: "Monthly",
    YEARLY: "Yearly",
  };
  return labels[recurrence] || "Once";
};
