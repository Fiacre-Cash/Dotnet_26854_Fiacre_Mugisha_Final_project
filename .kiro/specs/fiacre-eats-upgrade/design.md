# Design Document — Fiacre Eats Upgrade

## Overview

Fiacre Eats is a restaurant reservation web app. The upgrade adds user authentication (registration, login, JWT-based session management), links reservations to user accounts, enables cancellation by owners and admins, secures the admin dashboard, and polishes the UI for demo readiness.

The system follows a classic three-tier architecture:

```
Browser (React SPA)  ←→  Express REST API  ←→  MongoDB (Mongoose)
     port 3000                port 5000
```

All communication between frontend and backend is over HTTP/JSON. The frontend stores a JWT in `localStorage` and sends it as a `Bearer` token on every protected request. The backend validates the token via middleware before reaching route handlers.

Chrome compatibility is ensured by using standard Web APIs only: `localStorage`, `fetch`/`axios` (XHR), CSS Flexbox/Grid, and no vendor-prefixed properties. React 18 with `react-router-dom` v6 handles client-side routing without hash fragments, which Chrome handles natively.

---

## Architecture

### System Architecture Diagram

```mermaid
graph TD
    subgraph Browser["Browser (Chrome)"]
        UI["React SPA\n(port 3000)"]
        LS["localStorage\n(JWT)"]
    end

    subgraph Backend["Node.js / Express (port 5000)"]
        AR["authRoutes\n/api/auth"]
        RR["reservationRoutes\n/api/reservations"]
        AG["Auth_Guard\nmiddleware"]
        ADG["Admin_Guard\nmiddleware"]
        AS["Auth_Service"]
        RS["Reservation_Service"]
    end

    subgraph DB["MongoDB (Mongoose)"]
        UM["User Model"]
        RM["Reservation Model"]
    end

    UI -- "POST /api/auth/register\nPOST /api/auth/login" --> AR
    AR --> AS
    AS --> UM

    UI -- "Bearer JWT" --> AG
    AG -- "valid" --> RR
    AG -- "401" --> UI

    RR --> ADG
    ADG -- "admin only" --> RS
    RS --> RM
    RS -- "populate userId" --> UM

    UI -- "read/write JWT" --> LS
```

### Request Lifecycle

Every protected request flows through this chain:

```
Client Request
    │
    ▼
CORS middleware (express cors)
    │
    ▼
express.json() body parser
    │
    ▼
Route match (/api/auth/* or /api/reservations/*)
    │
    ├─ /api/auth/*  ──────────────────────────► Auth_Service handler
    │
    └─ /api/reservations/*
            │
            ▼
        Auth_Guard (verify JWT, attach req.user)
            │
            ├─ invalid/missing ──────────────► 401 response
            │
            ▼
        Route handler
            │
            ├─ GET /  ──► Admin_Guard ──────► Reservation_Service
            │
            └─ others ──────────────────────► Reservation_Service
```

---

## Components and Interfaces

### Backend Components

#### Auth_Service (`routes/authRoutes.js`)

Handles registration and login. No middleware applied — these are public endpoints.

| Method | Path | Body | Response |
|--------|------|------|----------|
| POST | `/api/auth/register` | `{ name, email, password }` | `{ token }` or 400/409 |
| POST | `/api/auth/login` | `{ email, password }` | `{ token }` or 401 |

#### Reservation_Service (`routes/reservationRoutes.js`)

All routes protected by `Auth_Guard`. The `GET /` route additionally requires `Admin_Guard`.

| Method | Path | Guard | Body/Params | Response |
|--------|------|-------|-------------|----------|
| POST | `/api/reservations` | Auth_Guard | `{ date, time, guests }` | Reservation or 400 |
| GET | `/api/reservations` | Auth_Guard + Admin_Guard | — | Reservation[] (populated) or 403 |
| GET | `/api/reservations/my` | Auth_Guard | — | Reservation[] |
| DELETE | `/api/reservations/:id` | Auth_Guard | `:id` | 200 or 403/404 |

#### Auth_Guard (`middleware/authMiddleware.js`)

```
Extract "Authorization: Bearer <token>" header
  → missing token  → 401 "No token provided"
  → jwt.verify(token, JWT_SECRET)
      → invalid/expired → 401 "Invalid token"
      → valid → attach decoded payload to req.user → next()
```

#### Admin_Guard (`middleware/adminMiddleware.js`)

Runs after `Auth_Guard` (so `req.user` is already set):

```
Check req.user.role === "admin"
  → not admin → 403 "Admin access required"
  → admin     → next()
```

### Frontend Components

#### Component Tree

```
App
├── BrowserRouter
│   ├── Navbar                    (auth-aware: shows name, logout or login/register links)
│   └── Routes
│       ├── /login          → LoginPage
│       ├── /register       → RegisterPage
│       ├── /               → ProtectedRoute → ReservationPage
│       │                         ├── ReservationForm   (book a table)
│       │                         └── MyReservations    (list + cancel)
│       └── /admin          → ProtectedRoute (adminOnly) → DashboardPage
│                                 └── ReservationsTable  (all reservations + cancel)
```

#### ProtectedRoute Component

A wrapper component that reads the JWT from `localStorage`. If absent, it redirects to `/login` using `react-router-dom`'s `<Navigate>`. If `adminOnly` prop is set, it additionally decodes the JWT payload and checks `role === "admin"`.

#### Navbar Component

Reads JWT from `localStorage` on render. Decodes the payload client-side (no verification — just display) to extract the user's name. Renders conditionally:
- Authenticated: user name + Logout button
- Unauthenticated: Login link + Register link

#### API Client (`src/api/client.js`)

A thin Axios instance with a request interceptor that automatically attaches the `Authorization: Bearer <token>` header from `localStorage`. All page components use this instead of raw `axios`.

```javascript
// src/api/client.js
const client = axios.create({ baseURL: 'http://localhost:5000' });
client.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
```

#### Page Components

| Component | Route | Responsibilities |
|-----------|-------|-----------------|
| `LoginPage` | `/login` | Email + password form, POST `/api/auth/login`, store JWT, redirect |
| `RegisterPage` | `/register` | Name + email + password form, POST `/api/auth/register`, store JWT, redirect |
| `ReservationPage` | `/` | Hosts `ReservationForm` and `MyReservations` |
| `ReservationForm` | — | Date/time/guests inputs, POST `/api/reservations`, inline success message |
| `MyReservations` | — | Fetch GET `/api/reservations/my`, list with Cancel buttons |
| `DashboardPage` | `/admin` | Fetch GET `/api/reservations`, render `ReservationsTable` |
| `ReservationsTable` | — | Structured table: date, time, guests, user name, email, cancel action |

---

## Data Models

### User Model (`models/User.js`)

```javascript
{
  name:     { type: String, required: true },
  email:    { type: String, required: true, unique: true },
  password: { type: String, required: true },   // bcrypt hash, cost factor ≥ 10
  role:     { type: String, default: "user" }   // "user" | "admin"
}
```

No changes to the schema shape — only adding `required` and `unique` constraints that were missing.

### Reservation Model (`models/Reservation.js`)

```javascript
{
  date:   { type: String, required: true },
  time:   { type: String, required: true },
  guests: { type: Number, required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
}
```

The key addition is `userId` — a required reference to the `User` collection. This enables:
- Ownership checks on DELETE
- `populate("userId", "name email")` on the admin GET endpoint

### JWT Payload

```json
{
  "id":   "<MongoDB ObjectId string>",
  "role": "user | admin",
  "iat":  1234567890,
  "exp":  1234567890
}
```

Signed with `process.env.JWT_SECRET`, expiry 24 hours (`expiresIn: "24h"`).

### Entity Relationship Diagram

```mermaid
erDiagram
    USER {
        ObjectId _id PK
        String name
        String email
        String password
        String role
    }
    RESERVATION {
        ObjectId _id PK
        String date
        String time
        Number guests
        ObjectId userId FK
    }
    USER ||--o{ RESERVATION : "owns"
```

---

## Sequence Diagrams

### User Registration / Login

```mermaid
sequenceDiagram
    participant B as Browser
    participant API as Express API
    participant DB as MongoDB

    B->>API: POST /api/auth/register { name, email, password }
    API->>DB: User.findOne({ email })
    DB-->>API: null (not found)
    API->>API: bcrypt.hash(password, 10)
    API->>DB: User.save()
    DB-->>API: saved user
    API->>API: jwt.sign({ id, role }, secret, { expiresIn: "24h" })
    API-->>B: 200 { token }
    B->>B: localStorage.setItem("token", token)
    B->>B: navigate("/")
```

### Make a Reservation

```mermaid
sequenceDiagram
    participant B as Browser
    participant AG as Auth_Guard
    participant API as Reservation_Service
    participant DB as MongoDB

    B->>AG: POST /api/reservations { date, time, guests }\nAuthorization: Bearer <token>
    AG->>AG: jwt.verify(token)
    AG->>API: req.user = { id, role }
    API->>DB: Reservation.find({ date, time })
    DB-->>API: existing[]
    alt existing.length >= 5
        API-->>B: 400 "No tables available for this slot"
    else
        API->>DB: Reservation.save({ ...body, userId: req.user.id })
        DB-->>API: saved reservation
        API-->>B: 200 reservation
        B->>B: show inline success message
    end
```

### Cancel a Reservation (User)

```mermaid
sequenceDiagram
    participant B as Browser
    participant AG as Auth_Guard
    participant API as Reservation_Service
    participant DB as MongoDB

    B->>AG: DELETE /api/reservations/:id\nAuthorization: Bearer <token>
    AG->>AG: jwt.verify(token) → req.user
    AG->>API: next()
    API->>DB: Reservation.findById(id)
    DB-->>API: reservation | null
    alt not found
        API-->>B: 404 "Reservation not found"
    else reservation.userId != req.user.id AND role != "admin"
        API-->>B: 403 "Forbidden"
    else authorized
        API->>DB: Reservation.findByIdAndDelete(id)
        API-->>B: 200 { message: "Cancelled" }
        B->>B: remove entry from list
    end
```

### Admin Dashboard Load

```mermaid
sequenceDiagram
    participant B as Browser
    participant AG as Auth_Guard
    participant ADG as Admin_Guard
    participant API as Reservation_Service
    participant DB as MongoDB

    B->>AG: GET /api/reservations\nAuthorization: Bearer <token>
    AG->>AG: jwt.verify(token) → req.user
    AG->>ADG: next()
    ADG->>ADG: req.user.role === "admin"?
    alt not admin
        ADG-->>B: 403 "Admin access required"
    else
        ADG->>API: next()
        API->>DB: Reservation.find().populate("userId","name email")
        DB-->>API: reservations[]
        API-->>B: 200 reservations[]
        B->>B: render ReservationsTable
    end
```

---

## Middleware Chain Design

### Auth_Guard (`middleware/authMiddleware.js`)

```
module.exports = (req, res, next) => {
  const header = req.headers.authorization        // "Bearer <token>"
  if (!header) → 401 "No token provided"
  const token = header.split(" ")[1]
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET)
    next()
  } catch {
    → 401 "Invalid token"
  }
}
```

Applied per-router: `router.use(authMiddleware)` at the top of `reservationRoutes.js`.

### Admin_Guard (`middleware/adminMiddleware.js`)

```
module.exports = (req, res, next) => {
  if (req.user?.role !== "admin") → 403 "Admin access required"
  next()
}
```

Applied only to the `GET /` route: `router.get("/", adminMiddleware, handler)`.

### Middleware Application in reservationRoutes.js

```
router.use(authMiddleware)                          ← all routes require auth
router.post("/", createReservation)
router.get("/my", getMyReservations)
router.get("/", adminMiddleware, getAllReservations) ← additionally requires admin
router.delete("/:id", cancelReservation)
```

Route order matters: `/my` must be declared before `/:id` to avoid Mongoose treating the string "my" as an ObjectId.

---

## Tech Stack Decisions

| Concern | Choice | Rationale |
|---------|--------|-----------|
| Password hashing | `bcryptjs` | Pure JS, no native bindings — simpler install on all platforms |
| JWT | `jsonwebtoken` | Standard Node.js JWT library, well-maintained |
| CSS approach | Single shared stylesheet (`src/styles/global.css`) + inline overrides | Avoids adding a CSS framework dependency; keeps the bundle small for a demo app |
| Responsive layout | CSS Flexbox + `@media (max-width: 768px)` | Native browser support, no library needed; Chrome handles this perfectly |
| HTTP client | Axios with a shared interceptor instance | Centralises auth header injection; avoids repetition across components |
| Token storage | `localStorage` | Acceptable for a demo app; note: for production, `httpOnly` cookies are preferred |
| React routing | `react-router-dom` v6 `<Navigate>` + wrapper component | Declarative protected routes without a third-party library |

### Chrome Compatibility Notes

- `localStorage` is fully supported in Chrome (no polyfill needed)
- Axios uses `XMLHttpRequest` under the hood — fully supported
- CSS Flexbox and Grid are fully supported since Chrome 29/57 respectively
- `jwt-decode` (client-side payload reading) uses `atob()` — supported in Chrome since v4
- No `document.cookie` manipulation, no Web Workers, no experimental APIs used
- CORS is handled server-side with the `cors` npm package; Chrome enforces CORS strictly, so the `cors()` middleware must be applied before routes (already done in `server.js`)

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Register round-trip

*For any* valid (name, email, password) triple where the email is not already registered, calling POST `/api/auth/register` should return a JWT, and subsequently calling POST `/api/auth/login` with the same credentials should also return a valid JWT.

**Validates: Requirements 1.1, 2.1**

---

### Property 2: Duplicate email rejected

*For any* email address that has already been registered, a second POST `/api/auth/register` request using that same email should return a 409 status regardless of the name or password provided.

**Validates: Requirements 1.2**

---

### Property 3: Missing registration fields rejected

*For any* registration request that omits at least one of name, email, or password, the Auth_Service should return a 400 status.

**Validates: Requirements 1.3**

---

### Property 4: Passwords stored as bcrypt hashes

*For any* registered user, the `password` field stored in MongoDB should never equal the plaintext password and should be a valid bcrypt hash (i.e., begins with `$2b$` and has a cost factor ≥ 10).

**Validates: Requirements 1.4**

---

### Property 5: Login credential validation

*For any* registered user, login with the correct password returns a JWT; login with any other password string returns 401; login with any email not in the database returns 401. The error message in both failure cases is "Invalid credentials".

**Validates: Requirements 2.2, 2.3**

---

### Property 6: JWT expiry is 24 hours

*For any* JWT issued by the Auth_Service (via register or login), decoding the payload should show `exp - iat === 86400` seconds.

**Validates: Requirements 2.4**

---

### Property 7: Missing token returns 401

*For any* protected route, a request sent without an `Authorization` header should receive a 401 response with the message "No token provided".

**Validates: Requirements 3.3**

---

### Property 8: Invalid token returns 401

*For any* protected route, a request sent with a malformed, tampered, or expired JWT in the `Authorization` header should receive a 401 response with the message "Invalid token".

**Validates: Requirements 3.4**

---

### Property 9: userId stored on every reservation

*For any* reservation created via POST `/api/reservations` by an authenticated user, the persisted document should have a `userId` field equal to the creating user's MongoDB `_id`.

**Validates: Requirements 4.1, 4.3**

---

### Property 10: /my returns only the requesting user's reservations

*For any* two distinct authenticated users who each have reservations, the response from GET `/api/reservations/my` for user A should contain only reservations whose `userId` matches user A's id, and no reservations belonging to user B.

**Validates: Requirements 4.2**

---

### Property 11: Full slot returns 400

*For any* date/time slot that already has exactly 5 reservations, a POST `/api/reservations` request for that same slot should return a 400 status with the message "No tables available for this slot".

**Validates: Requirements 4.4**

---

### Property 12: Cancel authorization — owner or admin succeeds, others get 403

*For any* reservation owned by user A, a DELETE `/api/reservations/:id` request from user A should return 200; the same request from user B (non-admin) should return 403; the same request from an admin user should return 200 regardless of ownership.

**Validates: Requirements 5.1, 5.2, 6.2**

---

### Property 13: Non-existent reservation returns 404

*For any* valid MongoDB ObjectId that does not correspond to an existing reservation, a DELETE `/api/reservations/:id` request should return a 404 status with the message "Reservation not found".

**Validates: Requirements 5.3**

---

### Property 14: Admin GET returns all reservations with populated user info

*For any* set of reservations created by multiple users, the response from GET `/api/reservations` by an admin should contain all reservations, and each reservation object should include the associated user's `name` and `email` fields (populated from the User collection).

**Validates: Requirements 6.1**

---

### Property 15: Non-admin GET /reservations returns 403

*For any* authenticated user whose role is not "admin", a GET `/api/reservations` request should return a 403 status with the message "Admin access required".

**Validates: Requirements 6.3**

---

### Property 16: Successful auth stores JWT and redirects

*For any* valid login or registration form submission, the resulting JWT should be present in `localStorage` under the key `"token"` and the browser location should be `/` after the operation completes.

**Validates: Requirements 7.3**

---

### Property 17: Logout clears JWT

*For any* authenticated session, clicking the Logout button should remove the `"token"` key from `localStorage` and redirect the browser to `/login`.

**Validates: Requirements 7.4**

---

### Property 18: Navbar renders correctly based on auth state

*For any* application state, if a JWT is present in `localStorage`, the Navbar should display the user's name and a Logout button; if no JWT is present, the Navbar should display Login and Register links and no Logout button.

**Validates: Requirements 7.5, 9.2**

---

### Property 19: Protected route redirects to /login without JWT

*For any* protected route (`/` and `/admin`), navigating to it without a JWT in `localStorage` should result in the browser being redirected to `/login`.

**Validates: Requirements 7.6**

---

### Property 20: Cancel removes entry from list on success

*For any* reservation displayed in the My Reservations list, clicking its Cancel button and receiving a 200 response should result in that reservation no longer appearing in the rendered list.

**Validates: Requirements 8.3**

---

### Property 21: Failed cancel shows error without removing entry

*For any* reservation displayed in the My Reservations list, if the DELETE request returns a non-2xx status, the reservation entry should remain in the list and an error message should be visible in the UI.

**Validates: Requirements 8.4**

---

### Property 22: Inline success message after booking

*For any* successful POST `/api/reservations`, the UI should display an inline success message containing the reservation details (date, time, guests), and `window.alert` should not be called.

**Validates: Requirements 9.3**

---

## Error Handling

### Backend Error Strategy

All route handlers use `try/catch` and return structured JSON error responses. No stack traces are exposed to the client.

| Scenario | Status | Body |
|----------|--------|------|
| Missing required fields | 400 | `{ message: "..." }` |
| Email already in use | 409 | `{ message: "Email already in use" }` |
| Invalid credentials | 401 | `{ message: "Invalid credentials" }` |
| No token | 401 | `{ message: "No token provided" }` |
| Invalid/expired token | 401 | `{ message: "Invalid token" }` |
| Forbidden (non-owner) | 403 | `{ message: "Forbidden" }` |
| Admin access required | 403 | `{ message: "Admin access required" }` |
| Reservation not found | 404 | `{ message: "Reservation not found" }` |
| Slot full | 400 | `{ message: "No tables available for this slot" }` |
| Unexpected server error | 500 | `{ message: "Internal server error" }` |

### Frontend Error Strategy

- Axios errors are caught in `try/catch` blocks in each component
- `error.response.data.message` is extracted and displayed in a `<p className="error-msg">` element near the relevant form or list
- On 401 responses from any protected endpoint, the frontend clears `localStorage` and redirects to `/login` (handled in the Axios response interceptor)
- No `window.alert` or `window.confirm` calls anywhere in the upgraded codebase

---

## Testing Strategy

### Dual Testing Approach

Both unit tests and property-based tests are required. They are complementary:
- Unit tests catch concrete bugs at specific inputs and verify integration points
- Property tests verify universal correctness across randomised inputs

### Backend Testing

**Framework**: Jest + Supertest for HTTP integration tests  
**Property-based library**: `fast-check` (TypeScript-compatible, works with plain JS)

Each property-based test runs a minimum of 100 iterations (`numRuns: 100`).

**Unit tests** cover:
- Auth_Guard: specific token strings (missing, malformed, expired)
- Admin_Guard: role check with a mock `req.user`
- Slot capacity: exactly 5 reservations then a 6th attempt
- Reservation ownership: specific user IDs

**Property tests** (one test per property, tagged with feature and property number):

```javascript
// Feature: fiacre-eats-upgrade, Property 1: Register round-trip
it('register then login succeeds for any valid credentials', async () => {
  await fc.assert(fc.asyncProperty(
    fc.record({ name: fc.string({minLength:1}), email: fc.emailAddress(), password: fc.string({minLength:6}) }),
    async ({ name, email, password }) => {
      const reg = await request(app).post('/api/auth/register').send({ name, email, password });
      expect(reg.status).toBe(200);
      expect(reg.body.token).toBeDefined();
      const login = await request(app).post('/api/auth/login').send({ email, password });
      expect(login.status).toBe(200);
      expect(login.body.token).toBeDefined();
    }
  ), { numRuns: 100 });
});
```

Properties 1–15 are all backend property tests following this pattern.

### Frontend Testing

**Framework**: React Testing Library + Jest  
**Property-based library**: `fast-check`

**Unit tests** cover:
- `ProtectedRoute`: renders children with token, redirects without
- `Navbar`: snapshot with and without token in localStorage
- `LoginPage` / `RegisterPage`: form submission calls correct API

**Property tests** cover Properties 16–22:

```javascript
// Feature: fiacre-eats-upgrade, Property 18: Navbar renders correctly based on auth state
it('Navbar shows correct links for any auth state', async () => {
  await fc.assert(fc.asyncProperty(
    fc.boolean(),
    async (isAuthenticated) => {
      if (isAuthenticated) localStorage.setItem('token', mockJwt);
      else localStorage.removeItem('token');
      render(<Navbar />);
      if (isAuthenticated) {
        expect(screen.getByText(/logout/i)).toBeInTheDocument();
      } else {
        expect(screen.getByText(/login/i)).toBeInTheDocument();
        expect(screen.getByText(/register/i)).toBeInTheDocument();
      }
    }
  ), { numRuns: 100 });
});
```

### Test Configuration

- Each property test is tagged with a comment: `// Feature: fiacre-eats-upgrade, Property N: <property_text>`
- Minimum 100 iterations per property test (`numRuns: 100` in `fc.assert`)
- Each correctness property (1–22) maps to exactly one property-based test
- Unit tests handle specific examples, edge cases (empty strings, ObjectId format), and error conditions
