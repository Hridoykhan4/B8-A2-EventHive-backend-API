import { Router } from "express";
import auth from "../../middleware/auth.middleware";
import { bookingController } from "./booking.controller";

const bookingRouter = Router()

bookingRouter.get('', auth('attendee', 'organizer'), bookingController.getBooking )

export default bookingRouter