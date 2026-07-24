import { Response } from "express";
import { AuthRequest } from "../middlewares/auth.middleware";
import {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
} from "../services/event.service";

export const getAllEvents = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const events = await getEvents(userId);

    res.status(200).json({
      success: true,
      data: events,
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

export const getSingleEvent = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { id } = req.params;
    const eventId = Array.isArray(id) ? id[0] : id;

    const event = await getEventById(eventId, userId);

    res.status(200).json({
      success: true,
      data: event,
    });
  } catch (err: any) {
    res.status(404).json({
      success: false,
      message: err.message,
    });
  }
};

export const createNewEvent = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { title, description, startDate, endDate, time, category, priority, recurrence, reminder, notes } = req.body;

    const event = await createEvent(userId, title, description, startDate, endDate, time, category, priority, recurrence, reminder, notes);

    res.status(201).json({
      success: true,
      data: event,
    });
  } catch (err: any) {
    res.status(400).json({
      success: false,
      message: err.message,
    });
  }
};

export const updateExistingEvent = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { id } = req.params;
    const eventId = Array.isArray(id) ? id[0] : id;
    const { title, description, startDate, endDate } = req.body;

    const event = await updateEvent(eventId, userId, title, description, startDate, endDate);

    res.status(200).json({
      success: true,
      data: event,
    });
  } catch (err: any) {
    res.status(400).json({
      success: false,
      message: err.message,
    });
  }
};

export const deleteExistingEvent = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { id } = req.params;
    const eventId = Array.isArray(id) ? id[0] : id;

    const result = await deleteEvent(eventId, userId);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err: any) {
    res.status(404).json({
      success: false,
      message: err.message,
    });
  }
};
