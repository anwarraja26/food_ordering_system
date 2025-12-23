# Food Ordering Platform

Two-backend architecture built on MERN principles: Express + MongoDB services feeding a React-ready frontend, with Nginx acting as the shared API gateway and load balancer.

## Architecture Overview

- **Backends**: customer-facing service (auth, profiles, orders), partner-facing service (restaurants, payments), and location service (geocoding lookups).
- **Communication**: REST over HTTP; customer backend calls partner backend for payment capture.
- **Load Balancing**: Both the Node.js gateway and Nginx front the customer and partner services with round-robin rotation across multiple instances per service.
- **Authentication**: email/password login without JWT; client supplies the resulting `userId` to subsequent endpoints.
- **Scalability**: spin up additional processes for either backend and register them behind Nginx.

```
Client → Nginx → { Customer Backend ↔ Partner Backend } → MongoDB
```

## Service Responsibilities

| Backend | Default Port | Responsibilities |
| ------- | ------------ | ---------------- |
| Customer Backend | 4000 | Registration, login, profile management, order placement |
| Partner Backend | 4100 | Restaurant catalogue, menu management, mock payment processing |
| Location Backend | 4300 | Forward/backward geocoding via external provider |

## Project Structure

```
food-ordering/
├─ customer-backend/
├─ partner-backend/
├─ location-backend/
├─ frontend/
└─ nginx/
```

Key entry points:

- Customer bootstrap: [customer-backend/src/index.js](customer-backend/src/index.js)
- Auth flow logic: [customer-backend/src/controllers/auth.controller.js](customer-backend/src/controllers/auth.controller.js)
- Order orchestration: [customer-backend/src/controllers/order.controller.js](customer-backend/src/controllers/order.controller.js)
- Partner bootstrap: [partner-backend/src/index.js](partner-backend/src/index.js)
- Restaurant routing: [partner-backend/src/routes/restaurant.routes.js](partner-backend/src/routes/restaurant.routes.js)
- Payment processor: [partner-backend/src/controllers/payment.controller.js](partner-backend/src/controllers/payment.controller.js)
- Location bootstrap: [location-backend/src/index.js](location-backend/src/index.js)
- Geocoding controller: [location-backend/src/controllers/location.controller.js](location-backend/src/controllers/location.controller.js)
- Gateway configuration: [nginx/conf/nginx.conf](nginx/conf/nginx.conf)

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB running locally (two logical databases: `customer_backend`, `partner_backend`)
- Nginx (for routing/load balancing)

### Install Dependencies

From workspace root (cmd):

```
for %D in (customer-backend partner-backend location-backend gateway) do (cd %D && npm install && cd ..)
```

PowerShell equivalent:

```
"customer-backend","partner-backend","location-backend","gateway" | ForEach-Object { Push-Location $_; npm install; Pop-Location }
```

### Environment Files

Copy `.env.example` to `.env` in each backend and edit values:

- `MONGO_URI`: distinct database per backend
- `PARTNER_SERVICE_URL`: base URL for payment calls (customer backend). For load balancing use the gateway, e.g. `http://localhost:4200`.
- `CUSTOMER_SERVICE_URL` (optional cross-calls) on partner backend

Gateway `.env` additions:

- `CUSTOMER_BACKENDS`: comma-separated list of customer service instances (default `http://127.0.0.1:4000,http://127.0.0.1:4001`).
- `PARTNER_BACKENDS`: comma-separated list of partner service instances (default `http://127.0.0.1:4100,http://127.0.0.1:4101`).
- `LOCATION_BACKENDS`: comma-separated list of location service instances (default `http://127.0.0.1:4300,http://127.0.0.1:4301`).

Location service `.env` additions:

- `GEOCODER_BASE_URL`: upstream geocoding provider URL (defaults to OpenStreetMap Nominatim).
- `GEOCODER_USER_AGENT`: identifier sent to the provider (set per their usage policy).
- `GEOCODER_LANGUAGE`: preferred response locale (default `en`).

Partner backend `.env` additions:

- `LOCATION_SERVICE_URL`: base URL used to resolve location searches (default `http://127.0.0.1:4300`).
- `LOCATION_SEARCH_DELTA` (optional): decimal-degree radius for proximity filtering (default `0.05`).

### Frontend Setup

Install dependencies:

```
cd frontend
npm install
```

Copy environment template:

```
copy .env.example .env
```

Adjust `VITE_API_BASE_URL` if the gateway runs on a different host/port.

Start the React dev server (default http://localhost:5173):

```
npm run dev
```

The app expects the backends and Nginx gateway to be running; it proxies requests directly to the paths documented above.

### Authentication Workflow

- Register users via `/auth/register`; the API returns the created user with its `_id`.
- Log in via `/auth/login`; the response includes the same user document.
- Supply that `user.id` value when calling protected-style routes:
	- `GET /users/me?userId=<id>`
	- `PUT /users/me` body must include `userId`
	- `POST /users/me/addresses` body must include `userId`
	- `POST /orders` body must include `userId`
	- `GET /orders?userId=<id>` filters to the user; omit to see all orders

### Run the Backends (two instances each)

Customer backend primary instance:

```
cd customer-backend
npm run dev
```

Customer backend replica:

```
npm run dev:replica
```

Run both customer instances together:

```
npm run dev:all
```

Partner backend primary instance:

```
cd partner-backend
npm run dev
```

Partner backend replica:

```
npm run dev:replica
```

Run both partner instances together:

```
npm run dev:all
```

Location backend primary instance:

```
cd location-backend
npm run dev
```

Location backend replica:

```
npm run dev:replica
```

Run both location instances together:

```
npm run dev:all
```

The scripts set `PORT=4000/4001` for customer and `PORT=4100/4101` for partner, so all instances register with the gateway and Nginx pools without manual overrides.

Location scripts set `PORT=4300/4301`, keeping routing aligned with the gateway and Nginx defaults.

### Run the API Gateway

Launch the Node.js gateway (defaults to port 4200 and reads the upstream lists from `.env`):

```
cd gateway
npm run dev
```

### Start Nginx Gateway

Reload Nginx with the bundled config (uses the updated upstream pools pointing at ports `4000/4001` and `4100/4101`):

```
nginx -c "%cd%\nginx\conf\nginx.conf"
```

Gateway paths:

- `http://localhost:8080/auth/...`
- `http://localhost:8080/users/...`
- `http://localhost:8080/orders/...`
- `http://localhost:8080/restaurants/...`
- `http://localhost:8080/payments/...`
- `http://localhost:8080/locations/...`

Run `nginx -t` whenever you edit `nginx.conf` to confirm the syntax before reloading.

### Request Flow Example

1. Frontend hits `/orders` through Nginx.
2. Customer backend instance (whichever the gateway routed to) looks up the `userId` provided by the client, stores the order, and requests payment from partner backend via the gateway.
3. Partner backend records payment and replies with a payment ID.
4. Customer backend confirms order with payment reference and returns to client.

### Verify Load Balancing

- Hit `curl http://localhost:4200/health` repeatedly to see the gateway report both upstream pools.
- Call an API (e.g., `curl http://localhost:8080/orders/` or `curl "http://localhost:8080/locations/geocode?q=Coffee"`) several times and watch the rotating entries in gateway stdout and `nginx/logs/access.log`.
- Each backend exposes `/health`; hitting `http://localhost:4000/health` and `http://localhost:4001/health` (and the partner equivalents) confirms that both replicas are alive.
- Location replicas respond on `http://localhost:4300/health` and `http://localhost:4301/health`.

### Location-Based Experiences

- Admins can press **Search Location Suggestions** when creating restaurants to capture geocoded address data (including coordinates) from the location microservice before saving.
- Users on the **Profile** page can request address suggestions via **Suggest Address** to auto-fill their saved delivery locations.
- Guests on the **Restaurants** page can enter a city/landmark, pick a suggestion, and the catalog refreshes through the partner backend using the location service metadata to filter nearby partners; clear the filter with **Clear** to return to the full list.

## Next Steps

1. Add validation (Joi/Zod) and structured error handling for both APIs.
2. Harden cross-service communication with retries/circuit breakers.
3. Implement real payment provider integration with webhook reconciliation.
4. Containerize the stack (Docker Compose) for simplified local orchestration.
