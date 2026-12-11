# EventHive API

EventHive is a backend API for creating events and booking tickets. It supports two types of users: attendees and organizers. Anyone can browse events, while authenticated users can book tickets, view their bookings, and cancel a booking. Organizers can also create and manage their own events.

The project is built with Express, TypeScript, PostgreSQL, and raw SQL. I used a feature-based layered structure to keep the authentication, event, and booking logic separate and easier to maintain.

## Links

- GitHub repository: [B8-A2-EventHive-backend-API](https://github.com/Hridoykhan4/B8-A2-EventHive-backend-API)
- Live API: `https://eventhive-server-livid.vercel.app/`
- Interview video: `https://drive.google.com/file/d/150tt7ML_MaN6Pj4YcvhpgJ9or88uZGi4/view?usp=sharing`

## Main Features

- User registration and login with JWT authentication
- Attendee and organizer roles
- Public event listing with optional search
- Single event details with organizer information
- Event creation, update, and deletion by its owner
- Ticket booking with automatic price calculation
- Seat availability tracking
- Booking history for the logged-in user
- Booking cancellation with automatic seat restoration
- Transaction-based booking and cancellation
- Centralized error handling
- Parameterized SQL queries to prevent SQL injection

## Technology Used

- Node.js
- TypeScript
- Express.js 5
- PostgreSQL
- `pg` connection pool
- JSON Web Token
- bcryptjs
- CORS
- dotenv

## Project Structure

```text
src/
├── config/
├── database/
├── middleware/
├── modules/
│   ├── auth/
│   ├── bookings/
│   └── events/
├── utils/
├── app.ts
└── server.ts
```

Each feature contains its own route, controller, service, interface, and related files. The main request flow is:

```text
route -> controller -> service -> database
```

## Getting Started

### Prerequisites

Make sure the following are installed:

- Node.js 22.x or 24.x
- PostgreSQL
- npm

### Installation

1. Clone the repository:

```bash
git clone https://github.com/Hridoykhan4/B8-A2-EventHive-backend-API.git
```

2. Open the project directory:

```bash
cd B8-A2-EventHive-backend-API
```

3. Install the dependencies:

```bash
npm install
```

4. Create a `.env` file in the project root. You can follow `.env.example`:

```env
PORT=5000
DATABASE_URL=postgresql://username:password@localhost:5432/eventhive
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
```

5. Start the development server:

```bash
npm run dev
```

The database tables are initialized when the server starts. The local API will be available at:

```text
http://localhost:5000
```

## Authentication

Protected endpoints require a JWT in the `Authorization` header. Both formats are supported:

```text
Authorization: Bearer <token>
```

or

```text
Authorization: <token>
```

The JWT payload contains the authenticated user's `id` and `role`.

## User Roles

### Attendee

- Can browse and search events
- Can book tickets
- Can view their own bookings
- Can cancel their own bookings

### Organizer

- Has the same general booking access as an attendee
- Can create events
- Can update and delete only their own events
- Cannot book tickets for an event they created

## API Endpoints

Base path:

```text
/api/v1
```

### Authentication

#### Register a user

```http
POST /api/v1/auth/signup
```

Access: Public

Request body:

```json
{
  "name": "Sarah Connor",
  "email": "sarah@eventhive.com",
  "password": "securePassword123",
  "role": "organizer"
}
```

The `role` field is optional. It defaults to `attendee` when it is not provided.

#### Login

```http
POST /api/v1/auth/login
```

Access: Public

Request body:

```json
{
  "email": "sarah@eventhive.com",
  "password": "securePassword123"
}
```

A successful login returns a JWT and the user information without the password.

### Events

#### Get all events

```http
GET /api/v1/events
```

Access: Public

Events are returned newest first. A case-insensitive search can be performed on the event title and description:

```http
GET /api/v1/events?search=typescript
```

#### Get a single event

```http
GET /api/v1/events/:id
```

Access: Public

The response includes basic information about the event organizer.

#### Create an event

```http
POST /api/v1/events
```

Access: Organizer only

Request body:

```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "A session about TypeScript patterns and modular design.",
  "category": "tech",
  "date": "2026-12-20T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500
}
```

`available_seats` starts with the same value as `total_seats`. The organizer ID is taken from the JWT, not from the request body.

#### Update an event

```http
PATCH /api/v1/events/:id
```

Access: The organizer who created the event

Any of the following fields can be updated:

- `title`
- `description`
- `category`
- `date`
- `location`
- `total_seats`
- `price`

At least one valid field must be included. If `total_seats` changes, the available seat count is recalculated from the number of confirmed tickets already sold.

#### Delete an event

```http
DELETE /api/v1/events/:id
```

Access: The organizer who created the event

An event cannot be deleted while it has confirmed bookings. Cancelled bookings are removed with the event.

### Bookings

#### Book event tickets

```http
POST /api/v1/bookings
```

Access: Authenticated attendee or organizer

Request body:

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

The API checks that the event exists, has not started, and has enough seats. Organizers cannot book their own events. The total price is calculated automatically from the event price.

#### Get my bookings

```http
GET /api/v1/bookings
```

Access: Authenticated user

Only the logged-in user's bookings are returned, ordered from newest to oldest.

#### Cancel a booking

```http
PATCH /api/v1/bookings/:id/cancel
```

Access: The user who owns the booking

A confirmed booking can be cancelled before the event begins. The booked seats are added back to the event after cancellation.

## Response Format

Successful responses follow this structure:

```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {}
}
```

Error responses follow this structure:

```json
{
  "success": false,
  "message": "A clear error message"
}
```

Validation errors may also include an `errors` array with field-specific details.

## Important Business Rules

- Email addresses must be unique.
- Passwords are stored as hashes and are never returned in an API response.
- Only an organizer can create an event.
- An organizer can update or delete only their own event.
- An organizer cannot book their own event.
- Events that have already started cannot be booked.
- A user cannot book more tickets than the available seat count.
- An event with confirmed bookings cannot be deleted.
- A booking cannot be cancelled after the event has started.
- Cancelling the same booking more than once is not allowed.
- Booking and cancellation use database transactions to keep seat counts consistent.

## Status Codes

| Status | Meaning                                             |
| ------ | --------------------------------------------------- |
| `200`  | Request completed successfully                      |
| `201`  | Resource created successfully                       |
| `400`  | Invalid input or business-rule failure              |
| `401`  | Missing or invalid authentication                   |
| `403`  | Authenticated but not allowed to perform the action |
| `404`  | Requested resource was not found                    |
| `409`  | Duplicate or conflicting resource state             |
| `500`  | Unexpected server error                             |

## Author

Developed by [Hridoy Khan](https://github.com/Hridoykhan4).
