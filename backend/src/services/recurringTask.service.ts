import prisma from "../config/prisma";

export const generateRecurringTasks = async () => {
  console.log("Starting recurring task generation...");
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  
  // Get all tasks with recurrence that are not child tasks
  const recurringTasks = await prisma.task.findMany({
    where: {
      recurrence: {
        in: ["DAILY", "WEEKLY", "CUSTOM"]
      },
      parentTaskId: null
    }
  });
  
  console.log(`Found ${recurringTasks.length} recurring tasks to process`);
  
  for (const task of recurringTasks) {
    try {
      await generateTaskInstance(task, tomorrow);
    } catch (error) {
      console.error(`Failed to generate instance for task ${task.id}:`, error);
    }
  }
  
  console.log("Recurring task generation completed");
};

const generateTaskInstance = async (parentTask: any, targetDate: Date) => {
  const targetDay = targetDate.getDay(); // 0 = Sunday, 1 = Monday, etc.
  
  // Create date boundaries for the target day (local timezone)
  const dayStart = new Date(targetDate);
  dayStart.setHours(0, 0, 0, 0);
  
  const dayEnd = new Date(targetDate);
  dayEnd.setHours(23, 59, 59, 999);
  
  // Check if instance already exists for this date
  const existingInstance = await prisma.task.findFirst({
    where: {
      parentTaskId: parentTask.id,
      dueDate: {
        gte: dayStart,
        lt: dayEnd
      }
    }
  });
  
  if (existingInstance) {
    console.log(`Instance already exists for task ${parentTask.id} on ${targetDate.toDateString()}`);
    return;
  }
  
  // Check if task should be created based on recurrence pattern
  let shouldCreate = false;
  
  switch (parentTask.recurrence) {
    case "DAILY":
      shouldCreate = true;
      break;
      
    case "WEEKLY":
      shouldCreate = true;
      break;
      
    case "CUSTOM":
      if (parentTask.recurrenceDays) {
        const days = parentTask.recurrenceDays.split(",").map(Number);
        shouldCreate = days.includes(targetDay);
      }
      break;
  }
  
  if (shouldCreate) {
    // Set the due date to noon to avoid timezone issues
    const dueDate = new Date(targetDate);
    dueDate.setHours(12, 0, 0, 0);
    
    await prisma.task.create({
      data: {
        title: parentTask.title,
        description: parentTask.description,
        dueDate: dueDate,
        priority: parentTask.priority,
        status: "PENDING",
        recurrence: "NONE", // Child tasks don't repeat
        recurrenceDays: null,
        parentTaskId: parentTask.id,
        userId: parentTask.userId
      }
    });
    
    console.log(`Created instance for task ${parentTask.id} on ${targetDate.toDateString()}`);
  }
};

export const generateTasksForDateRange = async (startDate: Date, endDate: Date) => {
  console.log(`Generating tasks from ${startDate.toDateString()} to ${endDate.toDateString()}`);
  
  const recurringTasks = await prisma.task.findMany({
    where: {
      recurrence: {
        in: ["DAILY", "WEEKLY", "CUSTOM"]
      },
      parentTaskId: null
    }
  });
  
  const currentDate = new Date(startDate);
  currentDate.setHours(0, 0, 0, 0);
  
  while (currentDate <= endDate) {
    for (const task of recurringTasks) {
      try {
        await generateTaskInstance(task, new Date(currentDate));
      } catch (error) {
        console.error(`Failed to generate instance for task ${task.id}:`, error);
      }
    }
    currentDate.setDate(currentDate.getDate() + 1);
  }
  
  console.log("Task generation for date range completed");
};
