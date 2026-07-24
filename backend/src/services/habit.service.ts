import prisma from "../config/prisma";

export const getHabits = async (userId: string) => {
  const habits = await prisma.habit.findMany({
    where: { userId },
    include: {
      logs: {
        orderBy: { date: "desc" },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return habits;
};

export const getHabitById = async (habitId: string, userId: string) => {
  const habit = await prisma.habit.findFirst({
    where: {
      id: habitId,
      userId,
    },
    include: {
      logs: {
        orderBy: { date: "desc" },
      },
    },
  });

  if (!habit) {
    throw new Error("Habit not found");
  }

  return habit;
};

export const createHabit = async (userId: string, title: string) => {
  const habit = await prisma.habit.create({
    data: {
      userId,
      title,
      streak: 0,
    },
  });

  return habit;
};

export const updateHabit = async (
  habitId: string,
  userId: string,
  title?: string,
  streak?: number
) => {
  const habit = await prisma.habit.findFirst({
    where: {
      id: habitId,
      userId,
    },
  });

  if (!habit) {
    throw new Error("Habit not found");
  }

  const updatedHabit = await prisma.habit.update({
    where: { id: habitId },
    data: {
      ...(title && { title }),
      ...(streak !== undefined && { streak }),
    },
  });

  return updatedHabit;
};

export const deleteHabit = async (habitId: string, userId: string) => {
  const habit = await prisma.habit.findFirst({
    where: {
      id: habitId,
      userId,
    },
  });

  if (!habit) {
    throw new Error("Habit not found");
  }

  await prisma.habit.delete({
    where: { id: habitId },
  });

  return { message: "Habit deleted successfully" };
};

export const toggleHabitLog = async (habitId: string, userId: string, date: string, completed: boolean) => {
  const habit = await prisma.habit.findFirst({
    where: {
      id: habitId,
      userId,
    },
  });

  if (!habit) {
    throw new Error("Habit not found");
  }

  const existingLog = await prisma.habitLog.findFirst({
    where: {
      habitId,
      date: new Date(date),
    },
  });

  if (existingLog) {
    const updatedLog = await prisma.habitLog.update({
      where: { id: existingLog.id },
      data: { completed },
    });

    if (completed) {
      await prisma.habit.update({
        where: { id: habitId },
        data: { streak: { increment: 1 } },
      });
    } else {
      await prisma.habit.update({
        where: { id: habitId },
        data: { streak: { decrement: 1 } },
      });
    }

    return updatedLog;
  } else {
    const newLog = await prisma.habitLog.create({
      data: {
        habitId,
        date: new Date(date),
        completed,
      },
    });

    if (completed) {
      await prisma.habit.update({
        where: { id: habitId },
        data: { streak: { increment: 1 } },
      });
    }

    return newLog;
  }
};
