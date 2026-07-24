import prisma from "../config/prisma";
import { getTasksForDate } from "./recurrence.service";

/**
 * Calculate today's live stats (not finalized)
 * This updates the daily stats but does NOT finalize the streak
 */
export const calculateDailyStats = async (userId: string) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Get today's tasks using recurrence engine
  const todayTasks = await getTasksForDate(userId, today);

  const totalTasks = todayTasks.length;
  const completedTasks = todayTasks.filter(task => task.status === "COMPLETED").length;
  const completionRate = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
  const achievedStreak = completionRate >= 75;

  // Get current user streak (this is the finalized streak from previous days)
  const user = await prisma.user.findUnique({
    where: { id: userId }
  });

  if (!user) {
    throw new Error("User not found");
  }

  // Check if daily stats already exist for today
  let dailyStats = await prisma.dailyStats.findUnique({
    where: {
      userId_date: {
        userId,
        date: today
      }
    }
  });

  if (dailyStats) {
    // Update existing stats (but don't finalize if already finalized)
    if (!dailyStats.isFinalized) {
      dailyStats = await prisma.dailyStats.update({
        where: {
          userId_date: {
            userId,
            date: today
          }
        },
        data: {
          totalTasks,
          completedTasks,
          completionRate,
          achievedStreak,
          streakAfterEvaluation: user.streak // Current streak before today's evaluation
        }
      });
    }
  } else {
    // Create new stats
    dailyStats = await prisma.dailyStats.create({
      data: {
        userId,
        date: today,
        totalTasks,
        completedTasks,
        completionRate,
        achievedStreak,
        streakAfterEvaluation: user.streak,
        isFinalized: false
      }
    });
  }

  return dailyStats;
};

/**
 * Get live streak preview for today
 * Returns current completion rate and whether streak is at risk
 */
export const getLiveStreakPreview = async (userId: string) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Get today's tasks using recurrence engine
  const todayTasks = await getTasksForDate(userId, today);

  const totalTasks = todayTasks.length;
  const completedTasks = todayTasks.filter(task => task.status === "COMPLETED").length;
  const completionRate = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
  const isAtRisk = completionRate < 75 && totalTasks > 0;
  const willMaintainStreak = completionRate >= 75 && totalTasks > 0;

  // Get current finalized streak
  const user = await prisma.user.findUnique({
    where: { id: userId }
  });

  return {
    currentStreak: user?.streak || 0,
    completionRate,
    totalTasks,
    completedTasks,
    isAtRisk,
    willMaintainStreak,
    hasNoTasks: totalTasks === 0,
    message: getStreakMessage(completionRate, totalTasks)
  };
};

/**
 * Get streak message based on completion rate
 */
const getStreakMessage = (completionRate: number, totalTasks: number): string => {
  if (totalTasks === 0) {
    return "No tasks scheduled today.";
  }
  if (completionRate >= 75) {
    return "Great! Your streak will be preserved if you finish the day like this.";
  }
  return "Complete 75% of today's tasks to keep your streak.";
};

/**
 * Finalize streak for a specific date (usually called at end of day)
 * This permanently updates the streak based on the day's completion
 */
export const finalizeStreakForDate = async (userId: string, date: Date) => {
  const targetDate = new Date(date);
  targetDate.setHours(0, 0, 0, 0);

  // Get the daily stats for this date
  const dailyStats = await prisma.dailyStats.findUnique({
    where: {
      userId_date: {
        userId,
        date: targetDate
      }
    }
  });

  if (!dailyStats) {
    throw new Error("Daily stats not found for this date");
  }

  if (dailyStats.isFinalized) {
    // Already finalized, skip
    return dailyStats;
  }

  // Get yesterday's finalized stats to determine streak continuation
  const yesterday = new Date(targetDate);
  yesterday.setDate(yesterday.getDate() - 1);

  const yesterdayStats = await prisma.dailyStats.findUnique({
    where: {
      userId_date: {
        userId,
        date: yesterday
      }
    }
  });

  let newStreak = 0;

  // Handle empty day (no tasks) - streak remains unchanged
  if (dailyStats.totalTasks === 0) {
    newStreak = dailyStats.streakAfterEvaluation;
  } else if (dailyStats.achievedStreak) {
    // Success day - increment streak if yesterday was also successful
    if (yesterdayStats && yesterdayStats.isFinalized && yesterdayStats.totalTasks > 0 && yesterdayStats.achievedStreak) {
      newStreak = yesterdayStats.streakAfterEvaluation + 1;
    } else if (yesterdayStats && yesterdayStats.totalTasks === 0) {
      // Yesterday had no tasks, continue from current streak
      newStreak = dailyStats.streakAfterEvaluation + 1;
    } else {
      // Start new streak
      newStreak = 1;
    }
  } else {
    // Failed day - reset streak
    newStreak = 0;
  }

  // Update daily stats with finalized streak
  const updatedStats = await prisma.dailyStats.update({
    where: {
      userId_date: {
        userId,
        date: targetDate
      }
    },
    data: {
      streakAfterEvaluation: newStreak,
      isFinalized: true
    }
  });

  // Create permanent history record
  await prisma.streakHistory.create({
    data: {
      userId,
      date: targetDate,
      totalTasks: dailyStats.totalTasks,
      completedTasks: dailyStats.completedTasks,
      completionRate: dailyStats.completionRate,
      success: dailyStats.achievedStreak,
      streakAfterEvaluation: newStreak
    }
  });

  // Update user's current streak
  await prisma.user.update({
    where: { id: userId },
    data: { streak: newStreak }
  });

  return updatedStats;
};

/**
 * Evaluate and finalize yesterday's streak (called when user opens app on new day)
 */
export const evaluateYesterdayStreak = async (userId: string) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  // Check if yesterday was already finalized
  const yesterdayStats = await prisma.dailyStats.findUnique({
    where: {
      userId_date: {
        userId,
        date: yesterday
      }
    }
  });

  if (yesterdayStats && !yesterdayStats.isFinalized) {
    // Finalize yesterday's streak
    await finalizeStreakForDate(userId, yesterday);
  }
};

/**
 * Get streak history for a user
 */
export const getStreakHistory = async (userId: string, limit: number = 30) => {
  const history = await prisma.streakHistory.findMany({
    where: { userId },
    orderBy: { date: 'desc' },
    take: limit
  });

  return history;
};

/**
 * Get current user streak (finalized value)
 */
export const getUserStreak = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId }
  });

  return user?.streak || 0;
};
