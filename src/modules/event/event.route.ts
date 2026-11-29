import { Router } from "express";
import { eventController } from "./event.controller";
import auth from "../../middleware/auth.middleware";
import { USER_ROLE } from "../../utils/type";
import authMiddleware from "../../middleware/auth.middleware";

const router = Router();

router.post(
  "/events",
  authMiddleware(USER_ROLE.organizer),
  eventController.createEvent,
);

router.get("/events", eventController.getEvents);
router.get('/events/:id', eventController.getSingleEvent);
router.patch('/events/:id', authMiddleware(USER_ROLE.organizer), eventController.updateEvent)
router.delete('/events/:id', authMiddleware(USER_ROLE.organizer), eventController.deleteEvent)

export const eventRoute = router;
