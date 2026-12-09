import type { RequestHandler } from "express";
import { eventService } from "./event.service";
import AppError from "../../utils/AppError";
import sendResponse from "../../utils/sendResponse";

const getEvents: RequestHandler = async (req, res, next) => {
  try {
    const events = await eventService.getEventFromDB(
      req.query.search as string,
    );

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Events retrieved successfully",
      data: events,
    });
  } catch (err) {
    next(err);
  }
};

const organizeEvent: RequestHandler = async (req, res, next) => {
  try {
    const organizerId = req.user?.id;

    if (!organizerId) {
      throw new AppError(401, "Unauthorized Access");
    }

    const createdEvent = await eventService.createEventIntoDB(
      req.body,
      organizerId,
    );

    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "Event Created Successfully",
      data: createdEvent,
    });

    return [];
  } catch (err) {
    next(err);
  }
};

export const eventController = {
  getEvents,
  organizeEvent,
};
