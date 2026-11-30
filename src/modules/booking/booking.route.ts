import { Router } from "express";
import auth from "../../middleware/auth.middleware.js";
import { USER_ROLE } from "../../utils/type.js";
import authMiddleware from "../../middleware/auth.middleware.js";
import { bookingController } from "./booking.controller.js";

const router = Router();

router.post(
  "/bookings",
  authMiddleware(USER_ROLE.attendee, USER_ROLE.organizer),
  bookingController.creatBooking,
);

router.get("/bookings", authMiddleware(), bookingController.getBookings);

router.patch(
  "/bookings/:id/cancel",
  authMiddleware(USER_ROLE.attendee, USER_ROLE.organizer),
  bookingController.cancleBooking,
);

export const bookingRoute = router;
