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

const getEventById: RequestHandler = async (req, res, next) => {
  try {
    const rawId = Array.isArray(req.params.id)
      ? req.params.id[0]
      : req.params.id;
    const eventId = Number(rawId);

    if (!rawId || !Number.isInteger(eventId) || eventId <= 0) {
      throw new AppError(400, "Invalid event id");
    }

    const event = await eventService.getSingleEventFromDB(eventId);

    const events = await eventService.getSingleEventFromDB(eventId);
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event retrieved successfully",
      data: event,
    });
  } catch (err) {
    next(err);
  }
};

export const eventController = {
  getEvents,
  organizeEvent,
  getEventById,
};
