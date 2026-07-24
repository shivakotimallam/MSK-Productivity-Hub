import { Router } from "express";

import {
  getAllTasks,
  getTodayTasksController,
  getSingleTask,
  createNewTask,
  updateExistingTask,
  deleteExistingTask,
  completeTaskController,
  uncompleteTaskController,
  getTaskHistoryController,
  getTasksForDateRangeController,
} from "../controllers/task.controller";
import { authenticate } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import { createTaskSchema, updateTaskSchema } from "../validators/task.validator";

const router = Router();

router.get("/", authenticate, getAllTasks);

router.get("/today", authenticate, getTodayTasksController);

router.get("/range", authenticate, getTasksForDateRangeController);

router.get("/:id", authenticate, getSingleTask);

router.get("/:id/history", authenticate, getTaskHistoryController);

router.post("/", authenticate, validate(createTaskSchema), createNewTask);

router.put("/:id", authenticate, validate(updateTaskSchema), updateExistingTask);

router.post("/:id/complete", authenticate, completeTaskController);

router.post("/:id/uncomplete", authenticate, uncompleteTaskController);

router.delete("/:id", authenticate, deleteExistingTask);

export default router;
