import { Router } from "express";
import auth from "../../middleware/auth.middleware";
import { bookingController } from "./booking.controller";

const bookingRouter = Router()

bookingRouter.get('', auth('attendee', 'organizer'), bookingController.getBooking )
bookingRouter.post('', auth('attendee', 'organizer'), bookingController.bookEventTickets)
bookingRouter.patch('/:id/cancel', auth('attendee', 'organizer'), bookingController.cancelBooking)

export default bookingRouter