import { Router } from "express";

import {
  getUserProfile,
  updateUserProfile,
  updateUserPassword,
  getUserStreakData,
  getLiveStreakData,
  getStreakHistoryData,
  resetUserStreak,
} from "../controllers/user.controller";
import { authenticate } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import { updateProfileSchema, changePasswordSchema } from "../validators/user.validator";

const router = Router();

router.get("/profile", authenticate, getUserProfile);

router.put("/profile", authenticate, validate(updateProfileSchema), updateUserProfile);

router.put("/password", authenticate, validate(changePasswordSchema), updateUserPassword);

router.get("/streak", authenticate, getUserStreakData);

router.get("/streak/live", authenticate, getLiveStreakData);

router.get("/streak/history", authenticate, getStreakHistoryData);

router.post("/reset-streak", authenticate, resetUserStreak);

export default router;
