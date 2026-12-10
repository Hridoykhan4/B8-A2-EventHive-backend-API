export interface CreateEventPayload {
  title?: unknown;
  description?: unknown;
  category?: unknown;
  date?: unknown;
  location?: unknown;
  total_seats?: unknown;
  price?: unknown;
}

export interface CreateEventInput {
  title: string;
  description: string;
  category: string;
  date: string | Date;
  location: string;
  total_seats: number;
  available_seats: number;
  price: number;
  organizer_id: number;
}

export interface EventResponse extends Omit<CreateEventInput, 'price'> {
  id: number;
  price: string | number;
  created_at: string | Date;
  updated_at: string | Date;
}


export const UPDATABLE_EVENT_FIELDS = [
  "title",
  "description",
  "category",
  "date",
  "location",
  "total_seats",
  "price",
] as const;