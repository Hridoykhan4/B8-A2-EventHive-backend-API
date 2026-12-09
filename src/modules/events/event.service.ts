import type { RequestHandler } from "express";
import { pool } from "../../database";
import type { CreateEventPayload, EventResponse } from "./event.interface";
import AppError from "../../utils/AppError";


const getSingleEventFromDB = async(id: number) => {
    const result = await pool.query<EventResponse>(`
        SELECT * FROM events WHERE id=$1 LIMIT 1
        `, [id])
        const event = result.rows[0];
        if (!event) {
          throw new AppError(404, "Event not found");
        }

        const organizerResult = await pool.query<{id: number; name: string; email: string}> (`
                SELECT id, name, email
                FROM users
                WHERE id = $1
                LIMIT 1
            `, [event.organizer_id])

            const organizer = organizerResult.rows[0];
            if (!organizer) {
              throw new AppError(404, "Organizer not found");
            }

        return {
            ...event,
            organizer
        }
}

const getEventFromDB = async (search: string) => {

    const trimmedSearch = typeof search === "string" ? search.trim() : "";

    if(trimmedSearch) {
        const result = await pool.query<EventResponse>(`
        SELECT * FROM events WHERE title ILike $1 OR description ILike $1 ORDER BY created_at DESC
        `, [`%${trimmedSearch}%`])
        return result.rows
    }

    const result = await pool.query<EventResponse>(
        `
        SELECT * FROM events ORDER BY created_at DESC
        `
    )
    return result.rows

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

export const eventService = {
  getEventFromDB,
  createEventIntoDB,
  getSingleEventFromDB
};
