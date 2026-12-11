import type { RequestHandler } from "express";
import AppError from "../../utils/AppError";
import { bookingService } from "./booking.service";
import sendResponse from "../../utils/sendResponse";

const getBooking: RequestHandler = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      throw new AppError(401, "Unauthorized Access");
    }

    const bookings = await bookingService.getUserBookingsFromDB(Number(userId));
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Bookings retrieved successfully",
      data: bookings,
    });
  } catch (err) {
    next(err);
  }
};

const bookEventTickets: RequestHandler = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      throw new AppError(401, "Unauthorized Access");
    }

    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      throw new AppError(400, "Invalid request body");
    }

    const eventId = req.body.event_id;
    const ticketsBooked = req.body.tickets_booked;
    if (
      req.body.event_id === undefined ||
      req.body.event_id === null ||
      req.body.event_id === "" ||
      !Number.isInteger(eventId) ||
      eventId <= 0
    ) {
      throw new AppError(400, "Invalid event_id");
    }

    if (
      req.body.tickets_booked === undefined ||
      req.body.tickets_booked === null ||
      req.body.tickets_booked === "" ||
      !Number.isInteger(ticketsBooked) ||
      ticketsBooked <= 0
    ) {
      throw new AppError(400, "tickets_booked must be a positive integer");
    }

    const booking = await bookingService.bookEventTicketsInDB(
      {
        event_id: eventId,
        tickets_booked: ticketsBooked,
      },
      Number(userId),
    );

    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "Tickets booked successfully",
      data: booking,
    });
  } catch (err) {
    next(err);
  }
};

const cancelBooking: RequestHandler = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      throw new AppError(401, "Unauthorized Access");
    }

    const bookingId = Number(req.params.id);
    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      throw new AppError(400, "Invalid booking id");
    }
    const cancelledBooking = await bookingService.cancelBookingInDB(
      bookingId,
      Number(userId),
    );

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Booking cancelled successfully",
      data: cancelledBooking,
    });
  } catch (err) {
    next(err);
  }
};

export const bookingController = {
  getBooking,
  bookEventTickets,
  cancelBooking,
};
