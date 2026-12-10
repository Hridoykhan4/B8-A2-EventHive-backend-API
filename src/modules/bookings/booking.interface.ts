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
