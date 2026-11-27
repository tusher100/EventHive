import { eventService } from "./event.service";
import type { Request, Response } from "express";

const createEvent = async (req: Request, res: Response) => {
  try {

    req.body.organizer_id = req.user?.id;

    const result = await eventService.createEventIntoDB(req.body,)
   
     res.status(201).json({
      success: true,
      message: "User added successfully",
      data: result.rows[0],
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error?.message,
      error: error,
    });
  }
}

export const eventController = {
createEvent,
}