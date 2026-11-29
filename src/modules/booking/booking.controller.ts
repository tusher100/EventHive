import type { Request, Response } from "express";
import { bookingService } from "./booking.service";

const creatBooking = async (req: Request, res: Response) => {
  try {
    req.body.attendee_id = req.user?.id;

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

export const bookingController = {
  creatBooking,
};
