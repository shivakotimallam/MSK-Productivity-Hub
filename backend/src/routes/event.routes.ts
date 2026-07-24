import { Router } from "express";

import {
  getAllEvents,
  getSingleEvent,
  createNewEvent,
  updateExistingEvent,
  deleteExistingEvent,
} from "../controllers/event.controller";
import { authenticate } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import { createEventSchema, updateEventSchema } from "../validators/event.validator";

const router = Router();

router.get("/", authenticate, getAllEvents);

router.get("/:id", authenticate, getSingleEvent);

router.post("/", authenticate, validate(createEventSchema), createNewEvent);

router.put("/:id", authenticate, validate(updateEventSchema), updateExistingEvent);

router.delete("/:id", authenticate, deleteExistingEvent);

export default router;
