import type { RequestHandler } from "express";
import { pool } from "../../database";
import type { CreateEventPayload, EventResponse } from "./event.interface";
import AppError from "../../utils/AppError";

const getSingleEventFromDB = async (id: number) => {
  const result = await pool.query<EventResponse>(
    `
        SELECT * FROM events WHERE id=$1 LIMIT 1
        `,
    [id],
  );
  const event = result.rows[0];
  if (!event) {
    throw new AppError(404, "Event not found");
  }

  const organizerResult = await pool.query<{
    id: number;
    name: string;
    email: string;
  }>(
    `
                SELECT id, name, email
                FROM users
                WHERE id = $1
                LIMIT 1
            `,
    [event.organizer_id],
  );

  const organizer = organizerResult.rows[0];
  if (!organizer) {
    throw new AppError(404, "Organizer not found");
  }

  return {
    ...event,
    organizer,
  };
};

const getEventFromDB = async (search: string) => {
  const trimmedSearch = typeof search === "string" ? search.trim() : "";

  if (trimmedSearch) {
    const result = await pool.query<EventResponse>(
      `
        SELECT * FROM events WHERE title ILike $1 OR description ILike $1 ORDER BY created_at DESC
        `,
      [`%${trimmedSearch}%`],
    );
    return result.rows;
  }

  const result = await pool.query<EventResponse>(
    `
        SELECT * FROM events ORDER BY created_at DESC
        `,
  );
  return result.rows;
};

const createEventIntoDB = async (
  payload: CreateEventPayload,
  organizerId: number,
): Promise<EventResponse> => {
  const title = typeof payload.title === "string" ? payload.title.trim() : "";
  const description =
    typeof payload.description === "string" ? payload.description.trim() : "";
  const category =
    typeof payload.category === "string" ? payload.category.trim() : "";
  const location =
    typeof payload.location === "string" ? payload.location.trim() : "";

  const rawDate =
    typeof payload.date === "string" || payload.date instanceof Date
      ? new Date(payload.date)
      : new Date(NaN);

  const totalSeats = Number(payload.total_seats);
  const price = Number(payload.price);

  if (
    !title ||
    !description ||
    !category ||
    !location ||
    !payload.date ||
    Number.isNaN(rawDate.getTime()) ||
    payload.total_seats === undefined ||
    payload.total_seats === null ||
    payload.total_seats === "" ||
    !Number.isInteger(totalSeats) ||
    totalSeats <= 0 ||
    payload.price === undefined ||
    payload.price === null ||
    payload.price === "" ||
    Number.isNaN(price) ||
    !Number.isFinite(price) ||
    price < 0
  ) {
    throw new AppError(
      400,
      "Invalid or missing event fields. Ensure all required fields are valid, total_seats > 0, and price >= 0",
    );
  }

  const normalizedPrice = Number(price.toFixed(2));
  const availableSeats = totalSeats;

  const result = await pool.query<EventResponse>(
    `
        
        INSERT INTO events(
        title,
        description,
        category,
        date,
        location,
        total_seats,
        available_seats,
        price,
        organizer_id
        )
        VALUES($1, $2, $3, $4, $5, $6, $7, $8, $9)  RETURNING 
        id,
        title,
        description,
        category,
        date,
        location,
        total_seats,
        available_seats,
        price,
        organizer_id,
        created_at,
        updated_at
        `,
    [
      title,
      description,
      category,
      rawDate.toISOString(),
      location,
      totalSeats,
      availableSeats,
      normalizedPrice,
      organizerId,
    ],
  );
  const createdEvent = result.rows[0];
  if (!createdEvent) {
    throw new AppError(500, "Failed to create event");
  }
  return createdEvent;
};

const updateEventInDB = async (
  eventId: number,
  payload: Partial<CreateEventPayload>,
  organizerId: number,
): Promise<EventResponse> => {
  const existingEventResult = await pool.query<EventResponse>(
    `
      SELECT * FROM events WHERE id = $1
      LIMIT 1
    `,
    [eventId],
  );

  const existingEvent = existingEventResult.rows[0];

  if (!existingEvent) {
    throw new AppError(404, "Event Not Found");
  }

  if (existingEvent.organizer_id !== organizerId) {
    throw new AppError(403, "You are not allowed to update this event");
  }

  const title =
    payload.title !== undefined
      ? String(payload.title).trim()
      : existingEvent.title;
  const description =
    payload.description !== undefined
      ? String(payload.description).trim()
      : existingEvent.description;
  const category =
    payload.category !== undefined
      ? String(payload.category).trim()
      : existingEvent.category;
  const location =
    payload.location !== undefined
      ? String(payload.location).trim()
      : existingEvent.location;

  const date =
    payload.date !== undefined
      ? new Date(String(payload.date))
      : new Date(existingEvent.date);
  if (
    (payload.date !== undefined && !payload.date) ||
    Number.isNaN(date.getTime())
  ) {
    throw new AppError(400, "Invalid date");
  }

  let price = Number(existingEvent.price);
  if (payload.price !== undefined) {
    const parsedPrice = Number(payload.price);
    if (
      payload.price === null ||
      payload.price === "" ||
      Number.isNaN(parsedPrice) ||
      !Number.isFinite(parsedPrice) ||
      parsedPrice < 0
    ) {
      throw new AppError(400, "Invalid price");
    }
    price = parsedPrice;
  }

  let totalSeats = existingEvent.total_seats;
  if (payload.total_seats !== undefined) {
    const parsedTotalSeats = Number(payload.total_seats);
    if (
      payload.total_seats === null ||
      payload.total_seats === "" ||
      !Number.isInteger(parsedTotalSeats) ||
      parsedTotalSeats <= 0
    ) {
      throw new AppError(400, "Invalid total_seats");
    }
    totalSeats = parsedTotalSeats;
  }

  if (!title || !description || !category || !location) {
    throw new AppError(400, "Invalid or empty event fields");
  }

  let availableSeats = existingEvent.available_seats;

  if (payload.total_seats !== undefined) {
    const soldResult = await pool.query<{ sold: string | number }>(
      `
        SELECT COALESCE(SUM(tickets_booked), 0) AS sold
        FROM bookings
        WHERE event_id = $1 AND status = 'confirmed'
      `,
      [eventId],
    );

    const soldTickets = Number(soldResult.rows[0]?.sold ?? 0);
    availableSeats = totalSeats - soldTickets;

    if (availableSeats < 0) {
      throw new AppError(
        400,
        "total_seats cannot be less than confirmed tickets already sold",
      );
    }
  }

  const updatedResult = await pool.query<EventResponse>(
    `
      UPDATE events
      SET
        title = $1,
        description = $2,
        category = $3,
        date = $4,
        location = $5,
        total_seats = $6,
        available_seats = $7,
        price = $8,
        updated_at = NOW()
      WHERE id = $9
      RETURNING *
    `,
    [
      title,
      description,
      category,
      date.toISOString(),
      location,
      totalSeats,
      availableSeats,
      Number(price.toFixed(2)),
      eventId,
    ],
  );

  const updatedEvent = updatedResult.rows[0];
  if (!updatedEvent) {
    throw new AppError(500, "Failed to update event");
  }

  return updatedEvent;
};

const deleteEventInDB = async (
  eventId: number,
  organizerId: number,
): Promise<null> => {
  const existingEventResult = await pool.query<{
    id: number;
    organizer_id: number;
  }>(
    `
      SELECT id, organizer_id
      FROM events
      WHERE id = $1
      LIMIT 1
    `,
    [eventId],
  );

  const existingEvent = existingEventResult.rows[0];
  if (!existingEvent) {
    throw new AppError(404, "Event not found");
  }

  if (existingEvent.organizer_id !== organizerId) {
    throw new AppError(403, "You are not allowed to delete this event");
  }

  const confirmedBookingResult = await pool.query<{ count: string }>(
    `
        SELECT COUNT(*)::text AS count
        FROM bookings
        WHERE event_id = $1 AND status='confirmed'
    `,
    [eventId],
  );

  const confirmedCount = Number(confirmedBookingResult.rows[0]?.count ?? 0);
  if (confirmedCount > 0) {
    throw new AppError(400, "Cannot delete event with confirmed bookings");
  }

  await pool.query(
    `
    DELETE FROM events
    WHERE id = $1
  `,
    [eventId],
  );

  return null;
};

export const eventService = {
  getEventFromDB,
  createEventIntoDB,
  getSingleEventFromDB,
  updateEventInDB,
  deleteEventInDB,
};
