# ReelTime — Movie Ticket Booking

ReelTime is a full-stack movie ticket booking demo built with MongoDB, Express, React, and Node.js. Browse a sample movie catalog, choose a cinema and showtime, select seats, and pay in Razorpay test mode.

## Features

- Email/password registration and sign-in.
- Search and filter a database-backed movie catalog.
- Sample movies and upcoming Chennai showtimes seeded when the database has no movie catalog or upcoming shows.
- Real movie posters loaded from TMDB; trailers play in a YouTube dialog with a direct YouTube fallback.
- Choose showtimes and seats on an interactive seat map.
- Temporary server-side seat holds prevent two users from paying for the same seats.
- Razorpay test-mode checkout with server-side order creation, signature verification, payment capture, and booking confirmation.
- UPI and card payment options in Razorpay Checkout when enabled for the test account.
- See your confirmed bookings and booking codes.
- Responsive interface; test mode does not move real funds.

## Technologies used

- **MongoDB and Mongoose** for persistent users, movies, showtimes, seat holds, bookings, and payment attempts.
- **Express.js and Node.js** for the REST API, authentication, booking workflows, and Razorpay integration.
- **React and Vite** for the responsive movie-booking interface.
- **JWT and bcryptjs** for authenticated sessions and password hashing.
- **Razorpay Checkout** for test-mode payments.

## Architecture

```text
React + Vite client
       │ JSON REST API (JWT for protected routes)
       ▼
Express + Node.js server
       │ Mongoose
       ▼
MongoDB (Atlas or local)

Payment flow:
React → server creates Razorpay order → Razorpay Checkout
      → server verifies signature/payment → booking is confirmed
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

For payments, create **test mode** API keys in the Razorpay Dashboard and set `RAZORPAY_KEY_ID` (`rzp_test_...`) and `RAZORPAY_KEY_SECRET` in `server/.env`. The backend rejects live keys. Never put the secret in the client or commit it. Razorpay Checkout offers the payment methods enabled for the test account; use Razorpay's current test UPI/card details from its [test mode documentation](https://razorpay.com/docs/payments/payments/test-card-upi-details/).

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
| GET | `/bookings/me` | Bearer token | List the signed-in user's bookings |
| POST | `/payments/orders` | Bearer token | Hold selected seats and create a Razorpay test order |
| POST | `/payments/verify` | Bearer token | Verify and capture payment, then confirm the booking |
| POST | `/payments/cancel` | Bearer token | Cancel pending checkout and release its seat hold |

Order request:

```json
{
  "showtimeId": "MongoDB showtime ID",
  "seats": ["B4", "B5"]
}
```

Include the login token as `Authorization: Bearer <token>` for booking and payment endpoints. The server validates seat identifiers, caps an order at ten seats, calculates the total from the showtime price, and returns a conflict if a requested seat has already been booked or held. A seat hold expires after 15 minutes. A booking is confirmed only after the backend verifies the Razorpay signature and payment.

## Project layout

```text
client/
  src/App.jsx                 Movie catalog, seat selection, and tickets
  src/login.jsx               Registration and sign-in
  src/services/api.js         API requests
server/
  src/models/                 User, movie, showtime, and booking schemas
  src/routes/                 Authentication, movie, booking, and payment endpoints
  src/middleware/             Authentication and error handling
  src/data/seedCatalog.js     Initial sample catalog and showtimes
```

## Screenshots and demo

![ReelTime sign-in screen](./docs/reeltime-login.png)

This screenshot was captured from the running application. A hosted live demo is not currently available; follow the setup instructions above to run it locally.

## Testing and verification

Verified locally:

- `npm run build` completes for the frontend.
- `GET /api/health` returns HTTP 200.
- `GET /api/movies` returns 16 seeded movies.

The payment flow has not been end-to-end verified. The current Razorpay test credentials are rejected by Razorpay; use a matching active test-mode key pair to test checkout.

## AI development experience — Code0

**Not completed:** Code0 has not been used on this project yet. Do not treat the Code0 requirement as fulfilled until this section is replaced with 3–5 activities actually completed using the [Code0 VS Code extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0). For each activity, record what you asked Code0 to do, how you independently verified the result, and the outcome.

Possible activities to perform and document (these are suggestions, not claims of completed Code0 usage):

1. Ask Code0 to trace registration and login; independently verify the route and test sign-up/sign-in.
2. Ask Code0 to review movie seeding and catalog search; independently inspect the seed data and verify the movie API response.
3. Ask Code0 to review seat-hold conflict handling; independently inspect the booking flow and test the unavailable-seat response.
4. Ask Code0 to explain payment signature verification; independently trace the server verification path and use valid Razorpay test credentials for a test transaction.
5. Ask Code0 to review API error handling; independently trigger a safe invalid request and confirm the response.

## Demo limitations

- Movie, cinema, and showtime data are sample records; there is no admin management screen or external catalog integration.
- Checkout uses Razorpay test mode only. Test transactions do not move real funds; do not use live API keys.
- Sample listings are inserted when the movie collection is empty.
- Posters and trailers are loaded from their respective providers; internet access is required, and media remains the property of its owners. ReelTime is not endorsed or certified by TMDB.
