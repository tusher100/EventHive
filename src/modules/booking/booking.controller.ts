import type { Request, Response } from "express";
import { bookingService } from "./booking.service.js";
import { eventService } from "../event/event.service.js";

const creatBooking = async (req: Request, res: Response) => {
  try {
    req.body = { ...req.body, attendee_id: req.user?.id };

    const result = await bookingService.createBookingIntoDB(req.body);
    res.status(201).json({
      success: true,
      message: "Tickets booked successfully",
      data: result.rows[0],
    });
  } catch (error: any) {
    if (
      error?.message ===
        "event_id and a valid tickets_booked count are required" ||
      error?.message === "Not enough seats available." ||
      error?.message === "Cannot book tickets for a past event"
    ) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }
    if (error?.message === "organizers cannot book their own events") {
      return res.status(403).json({
        success: false,
        message: error.message,
      });
    }

    if (error?.message === "Event Not Found") {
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

const getBookings = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    const result = await bookingService.getBookingFromDB(userId);

    res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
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

const cancleBooking = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    const result = await bookingService.cancelBookingFromDB(
      id as string,
      userId,
    );

    return res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: result,
    });
  } catch (error: any) {
    if (
      error?.message === "Invalid booking ID" ||
      error?.message === "Cannot cancel a booking after the event has started"
    ) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    if (error?.message === "You are not authorized to cancel this booking") {
      return res.status(403).json({
        success: false,
        message: error.message,
      });
    }

    if (error?.message === "Booking not found") {
      return res.status(404).json({
        success: false,
        message: error.message,
      });
    }

    if (error?.message === "Booking is already cancelled") {
      return res.status(409).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: error?.message || "Internal Server Error",
      error: error,
    });
  }
};

export const bookingController = {
  creatBooking,
  getBookings,
  cancleBooking,
};
