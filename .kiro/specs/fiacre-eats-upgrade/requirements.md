# Requirements Document

## Introduction

Fiacre Eats is a restaurant reservation web application built with React (frontend) and Node.js/Express/MongoDB (backend). The current app allows anonymous users to book a table and an admin to view all reservations via a dashboard. This upgrade makes the app demo-ready by adding user authentication, linking reservations to users, enabling cancellation, securing the admin dashboard, and polishing the UI.

## Glossary

- **Auth_Service**: The backend module responsible for user registration, login, and JWT issuance
- **Reservation_Service**: The backend module responsible for creating, listing, and cancelling reservations
- **Auth_Guard**: Middleware that validates a JWT on protected routes
- **Admin_Guard**: Middleware that validates a JWT and confirms the user role is "admin"
- **User**: A registered, authenticated person who can make and manage their own reservations
- **Admin**: A registered user with role "admin" who can view and cancel all reservations
- **JWT**: JSON Web Token used as a bearer token for session management
- **Slot**: A unique combination of date and time that has a maximum capacity of 5 reservations
- **Reservation**: A record linking a User to a Slot with a guest count

---

## Requirements

### Requirement 1: User Registration

**User Story:** As a visitor, I want to create an account, so that I can make and manage reservations under my identity.

#### Acceptance Criteria

1. WHEN a POST request is made to `/api/auth/register` with a valid name, email, and password, THE Auth_Service SHALL create a new User record and return a JWT.
2. IF a registration request is made with an email that already exists in the database, THEN THE Auth_Service SHALL return a 409 status with the message "Email already in use".
3. IF a registration request is missing name, email, or password, THEN THE Auth_Service SHALL return a 400 status with a descriptive validation message.
4. THE Auth_Service SHALL store passwords as bcrypt hashes with a minimum cost factor of 10.

---

### Requirement 2: User Login

**User Story:** As a registered user, I want to log in with my email and password, so that I can access my reservations.

#### Acceptance Criteria

1. WHEN a POST request is made to `/api/auth/login` with a valid email and password, THE Auth_Service SHALL return a signed JWT containing the user's id and role.
2. IF a login request is made with an email that does not exist, THEN THE Auth_Service SHALL return a 401 status with the message "Invalid credentials".
3. IF a login request is made with an incorrect password, THEN THE Auth_Service SHALL return a 401 status with the message "Invalid credentials".
4. THE Auth_Service SHALL sign JWTs with an expiry of 24 hours.

---

### Requirement 3: Protected Routes via JWT Middleware

**User Story:** As a system operator, I want all reservation endpoints to require authentication, so that anonymous access is prevented.

#### Acceptance Criteria

1. THE Auth_Guard SHALL extract the bearer token from the `Authorization` header of each incoming request.
2. WHEN a request arrives at a protected route with a valid JWT, THE Auth_Guard SHALL attach the decoded user payload to the request and pass control to the next handler.
3. IF a request arrives at a protected route without a token, THEN THE Auth_Guard SHALL return a 401 status with the message "No token provided".
4. IF a request arrives at a protected route with an expired or invalid token, THEN THE Auth_Guard SHALL return a 401 status with the message "Invalid token".

---

### Requirement 4: User-Linked Reservations

**User Story:** As a user, I want my reservations to be linked to my account, so that I can view and manage only my own bookings.

#### Acceptance Criteria

1. THE Reservation_Service SHALL store a `userId` field on every Reservation record, referencing the User who created it.
2. WHEN an authenticated user makes a GET request to `/api/reservations/my`, THE Reservation_Service SHALL return only the reservations belonging to that user.
3. WHEN an authenticated user makes a POST request to `/api/reservations`, THE Reservation_Service SHALL associate the new reservation with the requesting user's id.
4. IF a Slot already has 5 reservations, THEN THE Reservation_Service SHALL return a 400 status with the message "No tables available for this slot".

---

### Requirement 5: Reservation Cancellation

**User Story:** As a user, I want to cancel a reservation I made, so that I can free up the slot if my plans change.

#### Acceptance Criteria

1. WHEN an authenticated user makes a DELETE request to `/api/reservations/:id` for a reservation they own, THE Reservation_Service SHALL delete the reservation and return a 200 status.
2. IF an authenticated user makes a DELETE request to `/api/reservations/:id` for a reservation they do not own, THEN THE Reservation_Service SHALL return a 403 status with the message "Forbidden".
3. IF a DELETE request is made for a reservation id that does not exist, THEN THE Reservation_Service SHALL return a 404 status with the message "Reservation not found".

---

### Requirement 6: Admin Dashboard Controls

**User Story:** As an admin, I want to view all reservations and cancel any of them, so that I can manage the restaurant's bookings.

#### Acceptance Criteria

1. WHEN an authenticated admin makes a GET request to `/api/reservations`, THE Reservation_Service SHALL return all reservations with the associated user name and email populated.
2. WHEN an authenticated admin makes a DELETE request to `/api/reservations/:id`, THE Reservation_Service SHALL delete the reservation regardless of ownership.
3. IF a non-admin authenticated user makes a GET request to `/api/reservations`, THEN THE Admin_Guard SHALL return a 403 status with the message "Admin access required".
4. THE Admin_Guard SHALL verify both a valid JWT and a user role of "admin" before granting access to admin-only endpoints.

---

### Requirement 7: Frontend Authentication Flow

**User Story:** As a visitor, I want to register or log in through the app UI, so that I can access reservation features without using API tools.

#### Acceptance Criteria

1. THE Frontend SHALL provide a Login page at the `/login` route with email and password fields.
2. THE Frontend SHALL provide a Register page at the `/register` route with name, email, and password fields.
3. WHEN a user successfully logs in or registers, THE Frontend SHALL store the returned JWT in localStorage and redirect the user to the reservation page.
4. WHEN a user logs out, THE Frontend SHALL remove the JWT from localStorage and redirect the user to the login page.
5. THE Navbar SHALL display a "Logout" button WHILE a user is authenticated, and display "Login" and "Register" links WHILE no user is authenticated.
6. IF a user navigates to a protected route without a stored JWT, THEN THE Frontend SHALL redirect the user to the `/login` page.

---

### Requirement 8: My Reservations View

**User Story:** As a user, I want to see a list of my upcoming reservations, so that I can review and cancel them if needed.

#### Acceptance Criteria

1. THE Frontend SHALL provide a "My Reservations" section on the reservation page that lists the authenticated user's reservations.
2. WHEN the reservation page loads, THE Frontend SHALL fetch reservations from `/api/reservations/my` using the stored JWT as a bearer token.
3. WHEN a user clicks "Cancel" on a reservation, THE Frontend SHALL send a DELETE request to `/api/reservations/:id` and remove the entry from the list on success.
4. IF the cancellation request fails, THEN THE Frontend SHALL display an error message to the user without removing the entry from the list.

---

### Requirement 9: UI Polish

**User Story:** As a presenter, I want the app to look clean and professional, so that it makes a strong impression during the demo.

#### Acceptance Criteria

1. THE Frontend SHALL apply consistent styling using a CSS framework or a shared stylesheet across all pages.
2. THE Navbar SHALL display the currently logged-in user's name WHILE a user is authenticated.
3. THE Reservation form SHALL display a success message with the reservation details after a successful booking, instead of a browser alert.
4. THE Dashboard page SHALL display reservations in a structured table with columns for date, time, guests, user name, and a cancel action.
5. WHERE the app is viewed on a screen narrower than 768px, THE Frontend SHALL render all pages in a single-column layout without horizontal overflow.
