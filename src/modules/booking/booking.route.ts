import { Router } from "express";
import auth from "../../middleware/auth.middleware";
import { USER_ROLE } from "../../utils/type";
import authMiddleware from "../../middleware/auth.middleware";
import { bookingController } from "./booking.controller";

const router = Router();

router.post(
  "/bookings",
  authMiddleware(USER_ROLE.attendee, USER_ROLE.organizer),
  bookingController.creatBooking,
);


export const bookingRoute = router;
