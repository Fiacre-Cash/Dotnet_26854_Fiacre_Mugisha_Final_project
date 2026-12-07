require("dotenv").config();
const express = require("express");
const cors = require("cors");
const sequelize = require("./db");

// Import models to register associations
require("./models/User");
require("./models/Reservation");

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/reservations", require("./routes/reservationRoutes"));

const PORT = process.env.PORT || 5000;

// Sync tables then start server without destructive resets
sequelize.sync({ force: false, alter: false })
  .then(() => {
    console.log("PostgreSQL connected & tables synced");
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error("DB connection failed:", err.message);
  });
