import { Router } from "express";
import { eventController } from "./event.controller";
import auth from "../../middleware/auth.middleware";
import { USER_ROLE } from "../../utils/type";
import authMiddleware from "../../middleware/auth.middleware";


const router = Router();

router.post('/events', authMiddleware(USER_ROLE.organizer), eventController.createEvent)

export const eventRoute = router