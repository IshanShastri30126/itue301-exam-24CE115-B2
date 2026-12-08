# SwiftParcel — Courier Booking & Tracking System

**Course:** ITUE301 — Advanced Web Development Frameworks (Set A)  
**Stack:** React (Vite) · Express.js · MongoDB + Mongoose · JWT · bcrypt · node-cache · Node.js EventEmitter

---

## Project Structure

```text
├── backend/
│   ├── config/          # MongoDB connection & shared node-cache instance
│   ├── controllers/     # Route handlers (auth, hubs, parcels)
│   ├── events/          # Custom ParcelEventEmitter singleton
│   ├── listeners/       # Async SMS notification listener
│   ├── middleware/      # requestLogger, authGuard, authorize, validateParcel, 404, errorHandler
│   ├── models/          # Customer, Hub, Parcel Mongoose schemas
│   ├── routes/          # Express v1 routers
│   ├── .env.example     # Environment variable template
│   ├── seed.js          # Seeds 4 hubs (1 offline) + demo customer & agent
│   └── server.js        # Express entrypoint
└── frontend/
    ├── src/
    │   ├── components/  # NavBar, ParcelCard, ProtectedRoute
    │   ├── context/     # AuthContext (customer, token, role, login, logout)
    │   ├── pages/       # LoginPage, BookParcelPage, MyParcelsPage, AgentPanel (lazy)
    │   ├── App.jsx      # Router + Suspense
    │   └── index.css    # Design system
    └── .env.example     # Frontend API base URL template
```

---

## Setup & Run Instructions

### 1. MongoDB Setup
1. Ensure MongoDB is running locally on `mongodb://127.0.0.1:27017` (or use a MongoDB Atlas connection string).
2. Configure `backend/.env` from `backend/.env.example`:
   ```env
   MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
   JWT_SECRET=your_super_secret_jwt_key_here
   PORT=5000
   ```
3. Seed initial hubs and demo accounts:
   ```bash
   cd backend
   npm install
   npm run seed
   ```
   **Seeded Accounts:**
   - Customer: `customer@swiftparcel.in` / `customer123`
   - Agent: `agent@swiftparcel.in` / `agent123`

### 2. Backend Setup & Run
```bash
cd backend
npm start
# or: node server.js
```
The API listens on `http://localhost:5000` and exposes endpoints under `/api/v1/`.

### 3. Frontend Setup & Run
1. Configure `frontend/.env` from `frontend/.env.example`:
   ```env
   VITE_API_URL=http://localhost:5000
   ```
2. Install dependencies and start the Vite dev server:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

---

## Task 2: Lazy Loading Bundle-Size Evidence

Measured with `npm run build` (`vite build`) before and after loading `AgentPanel` with `React.lazy` + `Suspense`:

| Build Configuration | Main JS Bundle | Gzipped Size | Separate `AgentPanel` Chunk |
| :--- | :--- | :--- | :--- |
| **Before lazy loading** (eager import) | `281.16 kB` (`index-CEgQLxLH.js`) | `88.24 kB` | None (bundled in main) |
| **After lazy loading** (`React.lazy`) | `278.87 kB` (`index-DDF-nN0J.js`) | `88.00 kB` | `3.61 kB` (`AgentPanel-1XCSEk12.js`, gzip `1.33 kB`) |

---

## Task 3: Richardson Maturity Model Level

This API reaches **Level 2** of the Richardson Maturity Model. It models distinct domain resources with clean URIs (`/api/v1/hubs`, `/api/v1/parcels`, `/api/v1/parcels/:id/cancel`) and uses standard HTTP methods (`GET`, `POST`, `PATCH`) along with semantically accurate status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), while stopping short of Level 3 HATEOAS hypermedia links.

---

## Task 5(b): In-Memory Cache Response-Time Evidence

Measured across 3 cache `MISS` (MongoDB query) and 3 cache `HIT` (`node-cache` in-memory) requests to `GET /api/v1/hubs` (invalidated via `PATCH /api/v1/hubs/:id`):

| Trial | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| :--- | :--- | :--- |
| Run 1 | `23.87 ms` | `2.49 ms` |
| Run 2 | `6.66 ms` | `1.68 ms` |
| Run 3 | `8.11 ms` | `1.65 ms` |
| **Average** | **`12.88 ms`** | **`1.94 ms`** |

**Interpretation:** Serving hubs from `node-cache` eliminates database round-trip and BSON deserialization overhead, reducing average endpoint latency by ~85% (from `12.88 ms` to `1.94 ms`).

---

## Task 5(d): Scaling Analysis (3 Backend Instances Behind a Load Balancer)

With 3 Express instances behind a load balancer, in-process `node-cache` causes **cache inconsistency** (invalidating `hubs:all` on instance A leaves stale data on instances B and C) and lower hit rates, while the in-process `EventEmitter` only notifies listeners inside the single instance that handled the request (and loses in-flight events if that process restarts). To maintain **stateless service design**, replace `node-cache` with a shared distributed cache such as **Redis** so all instances read and invalidate the same key space, and replace the local `EventEmitter` with a durable message broker such as **RabbitMQ, Apache Kafka, or Redis Streams/BullMQ** consumed by independent worker processes.
