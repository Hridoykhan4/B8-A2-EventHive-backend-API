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

export const bookingController = {
  getBooking,
};
