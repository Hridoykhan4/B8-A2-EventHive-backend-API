import { pool } from "../../database";
import AppError from "../../utils/AppError";
import type {
  BookEventTicketsPayload,
  CancelledBookingResponse,
  CreatedBookingResponse,
  UserBookingItem,
} from "./booking.interface";

const getUserBookingsFromDB = async (
  userId: number,
): Promise<UserBookingItem[]> => {
  const result = await pool.query<{
    id: number;
    tickets_booked: number;
    total_price: string;
    status: "confirmed" | "cancelled";
    created_at: string;
    event_id: number;
    event_title: string;
    event_date: string;
    event_location: string;
  }>(
    `
            SELECT 
            b.id,
            b.tickets_booked,
            b.total_price,
            b.status,
            b.created_at,
            e.id AS event_id,
            e.title AS event_title,
            e.date AS event_date,
            e.location AS event_location
            FROM bookings b
            INNER JOIN events e ON b.event_id = e.id
            WHERE b.attendee_id = $1
            ORDER BY b.created_at DESC
      `,
    [userId],
  );

  return result.rows.map((row) => ({
    id: row.id,
    event: {
      id: row.event_id,
      title: row.event_title,
      date: row.event_date,
      location: row.event_location,
    },
    tickets_booked: row.tickets_booked,
    total_price: row.total_price,
    status: row.status,
    created_at: row.created_at,
  }));
};

const bookEventTicketsInDB = async (
  payload: BookEventTicketsPayload,
  userId: number,
): Promise<CreatedBookingResponse> => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const eventResult = await client.query<{
      id: number;
      date: string | Date;
      price: string | number;
      available_seats: number;
      organizer_id: number;
    }>(
      `
        SELECT id, organizer_id, date, price, available_seats
        FROM events
        WHERE id = $1
        FOR UPDATE
      `,
      [payload.event_id],
    );

    const event = eventResult.rows[0];

    if (!event) {
      throw new AppError(404, "Event not found");
    }

    if (Number(event.organizer_id) === Number(userId)) {
      throw new AppError(403, "Organizers cannot book their own events");
    }

    const eventTime = new Date(event.date).getTime();
    if (Number.isNaN(eventTime) || eventTime <= Date.now()) {
      throw new AppError(400, "Cannot book tickets for a past event");
    }

    if (event.available_seats < payload.tickets_booked) {
      throw new AppError(400, "Insufficient available seats for this event");
    }

    const unitPrice = Number(event.price);
    const totalPrice = (unitPrice * payload.tickets_booked).toFixed(2);

    const bookingResult = await client.query<CreatedBookingResponse>(
      `
                INSERT INTO bookings(
                    event_id,
                    attendee_id,
                    tickets_booked,
                    total_price,
                    status
                )
                VALUES ($1, $2, $3, $4, 'confirmed')
                RETURNING
                id,
                event_id,
                attendee_id,
                tickets_booked,
                total_price,
                status,
                created_at
            
            `,
      [payload.event_id, userId, payload.tickets_booked, totalPrice],
    );

    const createdBooking = bookingResult.rows[0];
    if (!createdBooking) {
      throw new AppError(500, "Failed to create booking");
    }

    await client.query(
      `
            UPDATE events
            SET
                available_seats = available_seats - $1,
                updated_at = NOW()        
                WHERE id = $2
        `,
      [payload.tickets_booked, payload.event_id],
    );

    await client.query("COMMIT");

    return createdBooking;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
};

const cancelBookingInDB = async (
  bookingId: number,
  userId: number,
): Promise<CancelledBookingResponse> => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const bookingResult = await client.query<{
      id: number;
      event_id: number;
      attendee_id: number;
      tickets_booked: number;
      total_price: string;
      status: "confirmed" | "cancelled";
      created_at: string;
      updated_at: string;
    }>(
      `
            SELECT 
           id,
          event_id,
          attendee_id,
          tickets_booked,
          total_price,
          status,
          created_at,
          updated_at
          FROM bookings
          WHERE id = $1
          FOR UPDATE       
            `,
      [bookingId],
    );

    const booking = bookingResult.rows[0];

    if (!booking) {
      throw new AppError(404, "Booking not found");
    }

    if (Number(booking.attendee_id) !== Number(userId)) {
      throw new AppError(403, "You are not allowed to cancel this booking");
    }

    if (booking.status === "cancelled") {
      throw new AppError(400, "Booking is already cancelled");
    }

    const eventResult = await client.query<{
      id: number;
      date: string | Date;
      available_seats: number;
    }>(
      `
            SELECT id, date, available_seats
            FROM events
            WHERE id=$1
            FOR UPDATE
        `,
      [booking.event_id],
    );

    const event = eventResult.rows[0];
    if (!event) {
      throw new AppError(404, "Event not found");
    }

    const eventTime = new Date(event.date).getTime();
    if (Number.isNaN(eventTime) || eventTime <= Date.now()) {
      throw new AppError(
        400,
        "Cannot cancel booking for a past or started event",
      );
    }

    const updatedBookingResult = await client.query<CancelledBookingResponse>(
      `
            UPDATE bookings
            SET status = 'cancelled'
            WHERE id = $1
            RETURNING 
            id,
          event_id,
          attendee_id,
          tickets_booked,
          total_price,
          status,
          created_at,
          updated_at
            
            `,
      [bookingId],
    );

    const cancelledBooking = updatedBookingResult.rows[0];
    if (!cancelledBooking) {
      throw new AppError(500, "Failed to cancel booking");
    }

    await client.query(
      `
            UPDATE events
            SET
                available_seats = available_seats + $1,
                updated_at = NOW()
                where id = $2
        `,
      [booking.tickets_booked, booking.event_id],
    );

    await client.query("COMMIT");

    return cancelledBooking;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
};

export const bookingService = {
  getUserBookingsFromDB,
  bookEventTicketsInDB,
  cancelBookingInDB,
};
