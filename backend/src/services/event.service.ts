import prisma from "../config/prisma";

export const getEvents = async (userId: string) => {
  const events = await prisma.calendarEvent.findMany({
    where: { userId },
    orderBy: { startDate: "asc" },
  });

  return events;
};

export const getEventById = async (eventId: string, userId: string) => {
  const event = await prisma.calendarEvent.findFirst({
    where: {
      id: eventId,
      userId,
    },
  });

  if (!event) {
    throw new Error("Event not found");
  }

  return event;
};

export const createEvent = async (
  userId: string,
  title: string,
  description?: string,
  startDate?: string,
  endDate?: string,
  time?: string,
  category?: string,
  priority?: string,
  recurrence?: string,
  reminder?: string,
  notes?: string
) => {
  const event = await prisma.calendarEvent.create({
    data: {
      userId,
      title,
      description,
      startDate: startDate ? new Date(startDate) : new Date(),
      endDate: endDate ? new Date(endDate) : new Date(),
      time,
      category: category as any || "PERSONAL",
      priority: priority as any || "MEDIUM",
      recurrence: recurrence as any || "NONE",
      reminder,
      notes,
    },
  });

  return event;
};

export const updateEvent = async (
  eventId: string,
  userId: string,
  title?: string,
  description?: string,
  startDate?: string,
  endDate?: string
) => {
  const event = await prisma.calendarEvent.findFirst({
    where: {
      id: eventId,
      userId,
    },
  });

  if (!event) {
    throw new Error("Event not found");
  }

  const updatedEvent = await prisma.calendarEvent.update({
    where: { id: eventId },
    data: {
      ...(title && { title }),
      ...(description !== undefined && { description }),
      ...(startDate && { startDate: new Date(startDate) }),
      ...(endDate && { endDate: new Date(endDate) }),
    },
  });

  return updatedEvent;
};

export const deleteEvent = async (eventId: string, userId: string) => {
  const event = await prisma.calendarEvent.findFirst({
    where: {
      id: eventId,
      userId,
    },
  });

  if (!event) {
    throw new Error("Event not found");
  }

  await prisma.calendarEvent.delete({
    where: { id: eventId },
  });

  return { message: "Event deleted successfully" };
};
