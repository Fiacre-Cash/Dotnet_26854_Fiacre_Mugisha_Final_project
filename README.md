# Restaurant Reservation System

A full-stack web application for restaurant table reservations, built with modern technologies. This system allows customers to browse the menu, make reservations, and manage their bookings, while providing administrators with comprehensive tools to manage reservations, staff, tables, and menu items.

## 🚀 Features

### Customer Features
- **User Registration & Authentication**: Secure user accounts with JWT-based authentication
- **Menu Browsing**: View restaurant menu with detailed item descriptions
- **Table Reservations**: Easy-to-use reservation system with real-time availability checking
- **Reservation Management**: View, track, and manage personal reservations
- **Responsive Design**: Mobile-friendly interface for seamless user experience

### Admin Features
- **Dashboard Overview**: Comprehensive statistics and insights
- **Reservation Management**: View, update, and manage all reservations
- **Staff Management**: Manage restaurant staff accounts
- **Table Management**: Configure and manage table availability
- **Menu Management**: Add, edit, and remove menu items
- **Settings**: System configuration and preferences

## 🛠 Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **PostgreSQL** - Database
- **Sequelize** - ORM for database operations
- **JWT** - Authentication tokens
- **bcrypt** - Password hashing
- **CORS** - Cross-origin resource sharing

### Frontend
- **React** - UI library
- **React Router** - Client-side routing
- **Axios** - HTTP client for API calls
- **CSS** - Styling

## 📋 Prerequisites

Before running this application, make sure you have the following installed:

- **Node.js** (v14 or higher)
- **PostgreSQL** (v12 or higher)
- **npm** or **yarn** package manager

## 🔧 Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Fiacre-Cash/Restaurant_reservation_system.git
   cd restaurant-system
   ```

2. **Backend Setup**
   ```bash
   cd backend
   npm install
   ```

3. **Frontend Setup**
   ```bash
   cd ../frontend
   npm install
   ```

4. **Database Configuration**

   Create a PostgreSQL database and update the connection details in `backend/.env`:
   ```env
   DATABASE_URL=postgresql://username:password@localhost:5432/database_name
   JWT_SECRET=your_jwt_secret_key
   PORT=5000
   ```

5. **Database Initialization**

   The application will automatically create tables on first run. To seed initial data:
   ```bash
   cd backend
   node scripts/seedUsers.js
   node scripts/makeAdmin.js
   ```

## 🚀 Running the Application

1. **Start the Backend Server**
   ```bash
   cd backend
   npm start
   ```
   The server will run on `http://localhost:5000`

2. **Start the Frontend**
   ```bash
   cd frontend
   npm start
   ```
   The application will be available at `http://localhost:3000`

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

### Reservations
- `POST /api/reservations` - Create reservation
- `GET /api/reservations/my` - Get user's reservations
- `GET /api/reservations` - Get all reservations (Admin)
- `GET /api/reservations/stats` - Get reservation statistics (Admin)
- `PATCH /api/reservations/:id/status` - Update reservation status (Admin)
- `DELETE /api/reservations/:id` - Cancel reservation

## 🗂 Project Structure

```
restaurant-system/
├── backend/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── db.js
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── styles/
│   │   └── utils/
│   └── package.json
├── .gitignore
└── README.md
```

## 🔐 Default Credentials

After running the seed scripts, you can use these credentials:

- **Admin Account**: Check the console output from `makeAdmin.js`
- **Test User**: Check the console output from `seedUsers.js`

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📞 Support

If you have any questions or need help, please open an issue on GitHub.

---

**Note**: This is a development project. For production deployment, additional security measures and optimizations should be implemented.</content>
<parameter name="filePath">c:\Users\hp\Downloads\restaurant-system\README.md