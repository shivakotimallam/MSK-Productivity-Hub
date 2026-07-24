import dotenv from "dotenv";
dotenv.config();

import app from "./app";
import cron from "node-cron";
import { generateRecurringTasks } from "./services/recurringTask.service";

console.log("PORT =", process.env.PORT);

const PORT = Number(process.env.PORT) || 8000;

app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});

// Schedule recurring task generation to run daily at midnight
cron.schedule("0 0 * * *", async () => {
  console.log("Running daily recurring task generation...");
  try {
    await generateRecurringTasks();
  } catch (error) {
    console.error("Error in recurring task generation:", error);
  }
});

// Also run on startup to catch any missed tasks
setTimeout(async () => {
  console.log("Running initial recurring task generation on startup...");
  try {
    await generateRecurringTasks();
  } catch (error) {
    console.error("Error in initial recurring task generation:", error);
  }
}, 5000);