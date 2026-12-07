# Restaurant Reservation MVC

An ASP.NET Core MVC implementation of the restaurant reservation system for the assignment. It uses C#, Razor Views, Entity Framework Core, and PostgreSQL.

## Run the project

1. Ensure PostgreSQL is running and the `restaurant_reservation_system` database exists.
2. Check the `ConnectionStrings:DefaultConnection` value in `appsettings.json`. For safer local development, replace the password with an environment variable or user secret.
3. From this directory, run:

```powershell
dotnet restore
dotnet run
```

4. Open the URL printed by ASP.NET Core. The configured HTTP profile uses `http://localhost:5080`.

The application calls `EnsureCreated` on startup and adds a sample customer and reservation when the database is empty.

## Main features

- Home dashboard with project purpose and navigation.
- Reservation list with search and status filtering.
- Create reservation form with required-field, email, phone, range, and length validation.
- Edit reservation form with status management.
- Details page and delete confirmation page.
- PostgreSQL persistence through EF Core and Npgsql.
- User-to-reservation foreign-key relationship.
- Duplicate time-slot capacity validation and meaningful error messages.

## Database design

- `MvcUsers`: customer identity, email, role, and primary key.
- `MvcReservations`: booking details and `UserId` foreign key to `MvcUsers`.
- The MVC tables are intentionally separate from the existing Node/Sequelize tables because their column types and naming conventions differ.
- Unique indexes protect user email addresses and reservation reference numbers.

## Assessment mapping

- **MVC structure:** Models, `ReservationsController`, and Razor Views are separated.
- **Database connectivity:** `ApplicationDbContext` uses the PostgreSQL Npgsql provider.
- **CRUD:** Create, list/read, edit/update, details, and delete actions are implemented.
- **Interface:** Shared layout, navigation, responsive Bootstrap tables, and forms.
- **Validation:** DataAnnotations and server-side capacity checks display validation feedback.
- **Testing:** Create or edit a booking, verify it appears in the list, refresh the page, then edit and delete it to demonstrate persistence.
Ctrl + F5