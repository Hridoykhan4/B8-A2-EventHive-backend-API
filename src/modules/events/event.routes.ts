import { Router } from "express";
import { eventController } from "./event.controller";
import auth from "../../middleware/auth.middleware";

const eventRouter = Router()

eventRouter.get('/', eventController.getEvents)
eventRouter.get('/:id', eventController.getEventById)
eventRouter.post('/', auth('organizer'), eventController.organizeEvent)

export default eventRouter;