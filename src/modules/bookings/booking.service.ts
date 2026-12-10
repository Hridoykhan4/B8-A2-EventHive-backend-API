import { pool } from "../../database";
import type { UserBookingItem } from "./booking.interface";

const getUserBookingsFromDB = async(userId: number) : Promise<UserBookingItem[]> => {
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


}

export const bookingService = {
    getUserBookingsFromDB
}