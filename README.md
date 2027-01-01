# CineBook — Online Movie Ticket Booking and Seat Reservation System

CineBook is a full-stack movie ticket booking demo built with MongoDB, Express, React, and Node.js. Browse a sample movie catalog, choose a Bengaluru cinema and showtime, select seats, and book tickets directly.

## Features

- Email/password registration and sign-in.
- Search and filter a database-backed movie catalog.
- Sample movies and upcoming Bengaluru showtimes seeded when the database has no movie catalog or upcoming shows.
- Real movie posters loaded from TMDB; trailers play in a YouTube dialog with a direct YouTube fallback.
- Choose showtimes and seats on an interactive seat map.
- Server-side seat availability checks prevent two users from booking the same seats.
- Book tickets immediately without a payment gateway.
- See your confirmed bookings and booking codes.
- Responsive interface.

## Technologies used

- **MongoDB and Mongoose** for persistent users, movies, showtimes, seat availability, and bookings.
- **Express.js and Node.js** for the REST API, authentication, and booking workflows.
- **React and Vite** for the responsive movie-booking interface.
- **JWT and bcryptjs** for authenticated sessions and password hashing.

## Architecture

```text
React + Vite client
       │ JSON REST API (JWT for protected routes)
       ▼
Express + Node.js server
       │ Mongoose
       ▼
MongoDB (Atlas or local)

Booking flow:
React → server checks and reserves seats → booking is confirmed
```

## Requirements

- Node.js 18.18 or newer
- npm
- MongoDB local service or a MongoDB Atlas URI

## Run locally

### Clone the repository

```bash
git clone https://github.com/Vignesh-coder-cell/devtrack-mern.git
cd devtrack-mern
```

### Configure the backend

```powershell
cd server
npm install
Copy-Item .env.example .env
```

Set `MONGODB_URI` and a long random `JWT_SECRET` in `server/.env`. Keep this file private and do not commit it.

Start the API:

```powershell
npm run dev
```

The API listens on `http://localhost:5000`. Check `http://localhost:5000/api/health`.

### Start the frontend

In another terminal:

```powershell
cd client
npm install
npm run dev
```

Open the Vite URL (normally `http://localhost:5173`). Create an account on the sign-in screen, then browse and book.

## API

Base URL: `http://localhost:5000/api`

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/health` | Public | API health |
| POST | `/auth/register` | Public | Create an account |
| POST | `/auth/login` | Public | Sign in and receive a JWT |
| GET | `/movies` | Public | List movies with future showtimes; supports `search` and `genre` |
| POST | `/bookings` | Bearer token | Book available seats and confirm tickets |
| GET | `/bookings/me` | Bearer token | List the signed-in user's bookings |

Booking request:

```json
{
  "showtimeId": "MongoDB showtime ID",
  "seats": ["B4", "B5"]
}
```

Include the login token as `Authorization: Bearer <token>` for booking endpoints. The server validates seat identifiers, caps a booking at ten seats, calculates the total from the showtime price, and returns a conflict if a requested seat has already been booked or is temporarily held.

## Project layout

```text
client/
  src/App.jsx                 Movie catalog, seat selection, and tickets
  src/login.jsx               Registration and sign-in
  src/services/api.js         API requests
server/
  src/models/                 User, movie, showtime, and booking schemas
  src/routes/                 Authentication, movie, and booking endpoints
  src/middleware/             Authentication and error handling
  src/data/seedCatalog.js     Initial sample catalog and showtimes
```

## Screenshots and demo

![CineBook sign-in screen](./docs/reeltime-login.png)

This screenshot was captured from the running application. A hosted live demo is not currently available; follow the setup instructions above to run it locally.

## Testing and verification

Verified locally:

- `npm run build` completes for the frontend.
- `GET /api/health` returns HTTP 200.
- `GET /api/movies` returns 16 seeded movies.


## AI development experience — Code0

**Not completed:** Code0 has not been used on this project yet. Do not treat the Code0 requirement as fulfilled until this section is replaced with 3–5 activities actually completed using the [Code0 VS Code extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0). For each activity, record what you asked Code0 to do, how you independently verified the result, and the outcome.

Possible activities to perform and document (these are suggestions, not claims of completed Code0 usage):

1. Ask Code0 to trace registration and login; independently verify the route and test sign-up/sign-in.
2. Ask Code0 to review movie seeding and catalog search; independently inspect the seed data and verify the movie API response.
3. Ask Code0 to review seat-hold conflict handling; independently inspect the booking flow and test the unavailable-seat response.
4. Ask Code0 to explain the seat reservation flow; independently trace the server validation path and test the unavailable-seat response.
5. Ask Code0 to review API error handling; independently trigger a safe invalid request and confirm the response.

## Demo limitations

- Movie, cinema, and showtime data are sample records; there is no admin management screen or external catalog integration.
- Sample listings are inserted when the movie collection is empty.
- Posters and trailers are loaded from their respective providers; internet access is required, and media remains the property of its owners. CineBook is not endorsed or certified by TMDB.
