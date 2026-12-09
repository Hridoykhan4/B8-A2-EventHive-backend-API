import { Router } from "express";
import { eventController } from "./event.controller";

const eventRouter = Router()

eventRouter.get('/', eventController.getEvents)

export default eventRouter;