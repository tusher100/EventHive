import { eventService } from "./event.service.js";
import type { Request, Response } from "express";

const createEvent = async (req: Request, res: Response) => {
  try {
    req.body = { ...req.body, organizer_id: req.user?.id };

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
    const result = await eventService.getAllEventsFromDB(
      req.query.search as string,
    );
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

const getSingleEvent = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await eventService.getSingleEventFromDB(id as string);

    res.status(200).json({
      success: true,
      message: "Event retrieved successfully",
      data: result.rows[0],
    });
  } catch (error: any) {
    if (error?.message === "Invalid id") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    if (error?.message === "Event not found") {
      return res.status(404).json({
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

const updateEvent = async (req: Request, res: Response) => {
  try {
    const id = req.params.id;
    const userId = req.user?.id;

    const result = await eventService.updateEventFromDB(
      id as string,
      userId,
      req.body,
    );
    res.status(200).json({
      success: true,
      message: "Event updated successfully",
      data: result,
    });
  } catch (error: any) {
    if (
      error?.message === "Invalid id" ||
      error?.message === "At least one updatable field is required" ||
      error?.message === "Total seats must be a number greater than zero" ||
      error?.message === "Price must be a number 0 or greater" ||
      error?.message === "total_seats cannot be below tickets already sold"
    ) {
      return res.status(400).json({
        success: false,
        message: error?.message,
      });
    }
    if (error?.message === "Not the owner") {
      return res.status(403).json({
        success: false,
        message: error?.message,
      });
    }
    if (error?.message === "Event not found") {
      return res.status(404).json({
        success: false,
        message: error?.message,
      });
    }
    res.status(500).json({
      success: false,
      message: error?.message,
      error: error,
    });
  }
};

const deleteEvent = async (req: Request, res: Response) => {
  try {
    const id = req.params.id;
    const userId = req.user?.id;
    const result = await eventService.deleteEventFromDB(id as string, userId);
    res.status(200).json({
      success: true,
      message: "Event deleted successfully",
      data: null,
    });
  } catch (error: any) {
    if (
      error?.message === "Invalid id" ||
      error?.message === "Cannot delete event with confirmed bookings"
    ) {
      return res.status(400).json({
        success: false,
        message: error?.message,
      });
    }
    if (error?.message === "Not the owner") {
      return res.status(403).json({
        success: false,
        message: error?.message,
      });
    }
    if (error?.message === "Event not found") {
      return res.status(404).json({
        success: false,
        message: error?.message,
      });
    }
    res.status(500).json({
      success: false,
      message: error?.message,
      error: error,
    });
  }
};

export const eventController = {
  createEvent,
  getEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent,
};
