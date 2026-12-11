export interface UserBookingItem {
  id: number;
  event: {
    id: number;
    title: string;
    date: string;
    location: string;
  };
  tickets_booked: number;
  total_price: string;
  status: "confirmed" | "cancelled";
  created_at: string;
}


export interface BookEventTicketsPayload {
  event_id: number;
  tickets_booked: number;
}

export interface CreatedBookingResponse {
  id: number;
  event_id: number;
  attendee_id: number;
  tickets_booked: number;
  total_price: string;
  status: "confirmed" | "cancelled";
  created_at: string;
}


export interface CancelledBookingResponse {
  id: number;
  event_id: number;
  attendee_id: number;
  tickets_booked: number;
  total_price: string;
  status: "confirmed" | "cancelled";
  created_at: string;
  updated_at: string
}