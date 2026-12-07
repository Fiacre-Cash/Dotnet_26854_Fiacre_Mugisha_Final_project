# Implementation Plan: Fiacre Eats Upgrade

## Overview

Incremental implementation of auth, user-linked reservations, cancellation, admin controls, and UI polish. Backend first, then frontend wiring, then run.

## Tasks

- [x] 1. Install backend dependencies and configure environment
  - Run `npm install bcryptjs jsonwebtoken` in the `backend/` directory
  - Create `backend/.env` with `MONGO_URI` and `JWT_SECRET` variables
  - _Requirements: 1.4, 2.1_

- [x] 2. Update data models
  - [x] 2.1 Update `backend/models/User.js` — add `required: true` to `name`, `email`, `password`; add `unique: true` to `email`; add `role` field defaulting to `"user"`
    - _Requirements: 1.1, 6.4_
  - [x] 2.2 Update `backend/models/Reservation.js` — add `userId` field as `{ type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }`
    - _Requirements: 4.1_

- [x] 3. Implement Auth_Guard and Admin_Guard middleware
  - [x] 3.1 Create `backend/middleware/authMiddleware.js` — extract Bearer token from `Authorization` header, call `jwt.verify`, attach decoded payload to `req.user`, return 401 on missing or invalid token
    - _Requirements: 3.1, 3.2, 3.3, 3.4_
  - [ ]* 3.2 Write property test for Auth_Guard — Property 7: Missing token returns 401; Property 8: Invalid token returns 401
    - **Property 7: Missing token returns 401**
    - **Property 8: Invalid token returns 401**
    - **Validates: Requirements 3.3, 3.4**
  - [x] 3.3 Create `backend/middleware/adminMiddleware.js` — check `req.user.role === "admin"`, return 403 "Admin access required" otherwise
    - _Requirements: 6.3, 6.4_

- [x] 4. Implement Auth_Service (registration and login)
  - [x] 4.1 Create `backend/routes/authRoutes.js` — POST `/api/auth/register`: validate fields, check duplicate email (409), hash password with bcrypt cost 10, save user, return signed JWT (`expiresIn: "24h"`)
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 2.4_
  - [x] 4.2 Add POST `/api/auth/login` to `authRoutes.js` — find user by email, compare password with bcrypt, return signed JWT or 401 "Invalid credentials"
    - _Requirements: 2.1, 2.2, 2.3_
  - [x] 4.3 Mount `authRoutes` in `backend/server.js` at `/api/auth`; ensure `dotenv.config()` is called and `cors()` is applied before routes
    - _Requirements: 1.1, 2.1_
  - [ ]* 4.4 Write property tests for Auth_Service
    - **Property 1: Register round-trip** — register then login succeeds for any valid credentials
    - **Property 2: Duplicate email rejected** — second register with same email returns 409
    - **Property 3: Missing registration fields rejected** — omitting any field returns 400
    - **Property 4: Passwords stored as bcrypt hashes** — stored password never equals plaintext, starts with `$2b$`, cost ≥ 10
    - **Property 5: Login credential validation** — correct password → JWT; wrong password → 401; unknown email → 401
    - **Property 6: JWT expiry is 24 hours** — `exp - iat === 86400` for any issued token
    - **Validates: Requirements 1.1–1.4, 2.1–2.4**

- [ ] 5. Checkpoint — Ensure all backend auth tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 6. Upgrade Reservation_Service routes
  - [x] 6.1 Update `backend/routes/reservationRoutes.js` — apply `router.use(authMiddleware)` at the top; update POST `/api/reservations` to set `userId: req.user.id` on the new reservation; add slot-capacity check (count existing reservations for same date+time, reject with 400 if ≥ 5)
    - _Requirements: 4.1, 4.3, 4.4_
  - [x] 6.2 Add GET `/api/reservations/my` route — return reservations where `userId === req.user.id` (declare before `/:id`)
    - _Requirements: 4.2_
  - [x] 6.3 Update GET `/api/reservations` — add `adminMiddleware` guard; call `.populate("userId", "name email")` on the query
    - _Requirements: 6.1, 6.3_
  - [x] 6.4 Add DELETE `/api/reservations/:id` route — find by id (404 if missing), check ownership or admin role (403 if neither), delete and return 200
    - _Requirements: 5.1, 5.2, 5.3, 6.2_
  - [ ]* 6.5 Write property tests for Reservation_Service
    - **Property 9: userId stored on every reservation** — created reservation has `userId` matching the requesting user's `_id`
    - **Property 10: /my returns only the requesting user's reservations** — user A's `/my` contains no reservations from user B
    - **Property 11: Full slot returns 400** — 6th reservation on a slot with 5 existing returns 400
    - **Property 12: Cancel authorization** — owner → 200; non-owner non-admin → 403; admin → 200
    - **Property 13: Non-existent reservation returns 404** — DELETE with unknown ObjectId returns 404
    - **Property 14: Admin GET returns all reservations with populated user info** — all reservations present, each has `userId.name` and `userId.email`
    - **Property 15: Non-admin GET /reservations returns 403**
    - **Validates: Requirements 4.1–4.4, 5.1–5.3, 6.1–6.3**

- [ ] 7. Checkpoint — Ensure all backend reservation tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 8. Set up frontend API client and shared stylesheet
  - [x] 8.1 Create `frontend/src/api/client.js` — Axios instance with `baseURL: "http://localhost:5000"`, request interceptor attaching `Authorization: Bearer <token>` from `localStorage`, response interceptor clearing token and redirecting to `/login` on 401
    - _Requirements: 3.1, 7.3, 7.6_
  - [x] 8.2 Create `frontend/src/styles/global.css` — shared stylesheet with CSS reset, Flexbox-based layout, responsive single-column breakpoint at `max-width: 768px`, consistent form and button styles
    - _Requirements: 9.1, 9.5_

- [x] 9. Implement ProtectedRoute and update Navbar
  - [x] 9.1 Create `frontend/src/components/ProtectedRoute.js` — read JWT from `localStorage`; if absent redirect to `/login`; if `adminOnly` prop is set decode payload and check `role === "admin"`, redirect to `/login` if not
    - _Requirements: 7.6_
  - [ ]* 9.2 Write property test for ProtectedRoute — Property 19: navigating to `/` or `/admin` without JWT redirects to `/login`
    - **Property 19: Protected route redirects to /login without JWT**
    - **Validates: Requirements 7.6**
  - [x] 9.3 Update `frontend/src/components/Navbar.js` — read and decode JWT from `localStorage` to extract user name; render user name + Logout button when authenticated; render Login and Register links when not; Logout clears `localStorage` and navigates to `/login`
    - _Requirements: 7.4, 7.5, 9.2_
  - [ ]* 9.4 Write property tests for Navbar — Property 17: Logout clears JWT; Property 18: Navbar renders correctly based on auth state
    - **Property 17: Logout clears JWT and redirects to /login**
    - **Property 18: Navbar shows name + Logout when authenticated, Login + Register when not**
    - **Validates: Requirements 7.4, 7.5, 9.2**

- [x] 10. Implement Login and Register pages
  - [x] 10.1 Create `frontend/src/pages/Login.js` — email + password form, POST `/api/auth/login` via api client, store JWT in `localStorage`, navigate to `/`, display error message on failure
    - _Requirements: 7.1, 7.3_
  - [x] 10.2 Create `frontend/src/pages/Register.js` — name + email + password form, POST `/api/auth/register` via api client, store JWT in `localStorage`, navigate to `/`, display error message on failure
    - _Requirements: 7.2, 7.3_
  - [ ]* 10.3 Write property test for auth pages — Property 16: Successful auth stores JWT and redirects to `/`
    - **Property 16: Successful auth stores JWT and redirects**
    - **Validates: Requirements 7.3**

- [x] 11. Update Reservation page
  - [x] 11.1 Update `frontend/src/pages/Reservation.js` — replace raw axios calls with api client; replace `window.alert` with inline success message showing date, time, and guests after successful POST
    - _Requirements: 9.3_
  - [x] 11.2 Add MyReservations section to `Reservation.js` — fetch GET `/api/reservations/my` on mount, render list with Cancel button per entry; on Cancel send DELETE, remove entry from list on 200, show inline error on failure
    - _Requirements: 8.1, 8.2, 8.3, 8.4_
  - [ ]* 11.3 Write property tests for Reservation page — Property 20: Cancel removes entry on success; Property 21: Failed cancel shows error without removing entry; Property 22: Inline success message after booking
    - **Property 20: Cancel removes entry from list on 200**
    - **Property 21: Failed cancel shows error, entry remains**
    - **Property 22: Inline success message shown, window.alert not called**
    - **Validates: Requirements 8.3, 8.4, 9.3**

- [x] 12. Update Dashboard page
  - [x] 12.1 Update `frontend/src/pages/Dashboard.js` — replace raw axios with api client; render reservations in a `<table>` with columns: date, time, guests, user name, user email, cancel action; send DELETE on cancel and remove row on success
    - _Requirements: 6.1, 6.2, 9.4_

- [x] 13. Wire everything together in App.js
  - [x] 13.1 Update `frontend/src/App.js` — wrap app in `<BrowserRouter>`; add `/login` → `<Login>` and `/register` → `<Register>` routes; wrap `/` in `<ProtectedRoute>` and `/admin` in `<ProtectedRoute adminOnly>`; import `global.css`
    - _Requirements: 7.1, 7.2, 7.6_

- [ ] 14. Final checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 15. Run the application
  - Start the backend: run `node backend/server.js` from the project root (or `cd backend && node server.js`)
  - Start the frontend: run `npm start` inside the `frontend/` directory — this opens the app in Chrome at 
  - Verify the full flow: register → make a reservation → view My Reservations → cancel → log out → log in as admin → view Dashboard

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- Route order in `reservationRoutes.js` matters: `/my` must be declared before `/:id`
- The `.env` file must be loaded with `dotenv.config()` before any `process.env` references in `server.js`
- Property tests use `fast-check` with `numRuns: 100`; each is tagged `// Feature: fiacre-eats-upgrade, Property N`
