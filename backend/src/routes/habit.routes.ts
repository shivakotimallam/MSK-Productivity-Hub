import { Router } from "express";

import {
  getAllHabits,
  getSingleHabit,
  createNewHabit,
  updateExistingHabit,
  deleteExistingHabit,
  toggleHabitCompletion,
} from "../controllers/habit.controller";
import { authenticate } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import { createHabitSchema, updateHabitSchema } from "../validators/habit.validator";

const router = Router();

router.get("/", authenticate, getAllHabits);

router.get("/:id", authenticate, getSingleHabit);

router.post("/", authenticate, validate(createHabitSchema), createNewHabit);

router.put("/:id", authenticate, validate(updateHabitSchema), updateExistingHabit);

router.delete("/:id", authenticate, deleteExistingHabit);

router.post("/:id/toggle", authenticate, toggleHabitCompletion);

export default router;
