import { eventService } from "./event.service";
import type { Request, Response } from "express";

const createEvent = async (req: Request, res: Response) => {
  try {
    req.body.organizer_id = req.user?.id;

    const result = await eventService.createEventIntoDB(req.body);

    res.status(201).json({
      success: true,
      message: "Event created successfully",
      data: result.rows[0],
    });
  } catch (error: any) {
    if (
      error?.message === "Fill up all required filed" ||
      error?.message === "Total seat must be a number or greater then zero" ||
      error?.message === "Available seats must be between 0 and total_seats" ||
      error?.message === "Price must be a number or greater then zero" ||
      error?.message === "Organizer  does not exist"
    ) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }
    res.status(500).json({
      success: false,
      message: error?.message,
      error: error,
    });
  }
};

const getEvents = async (req: Request, res: Response) => {
  try {
    const result = await eventService.getAllEvents(req.query.search as string);
    res.status(200).json({
      success: true,
      message: "Events retrieved successfully",
      data: result,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error?.message,
      error: error,
    });
  }
};

export const eventController = {
  createEvent,
  getEvents
};
