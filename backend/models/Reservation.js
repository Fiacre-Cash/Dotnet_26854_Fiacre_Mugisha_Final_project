const { DataTypes } = require("sequelize");
const sequelize = require("../db");
const User = require("./User");

const Reservation = sequelize.define("Reservation", {
  id:             { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  refNumber:      { type: DataTypes.STRING },
  fullName:       { type: DataTypes.STRING },
  email:          { type: DataTypes.STRING },
  phone:          { type: DataTypes.STRING },
  date:           { type: DataTypes.STRING },
  time:           { type: DataTypes.STRING },
  guests:         { type: DataTypes.INTEGER },
  seating:        { type: DataTypes.STRING, defaultValue: "any" },
  occasion:       { type: DataTypes.STRING, defaultValue: "" },
  specialRequests:{ type: DataTypes.TEXT, defaultValue: "" },
  status:         { type: DataTypes.STRING, defaultValue: "pending" },
  paymentMethod:  { type: DataTypes.STRING, defaultValue: "" },
  paymentAccount: { type: DataTypes.STRING, defaultValue: "" },
  paymentStatus:  { type: DataTypes.STRING, defaultValue: "unpaid" },
  paymentNote:    { type: DataTypes.STRING, defaultValue: "" },
}, { timestamps: false });

Reservation.belongsTo(User, { foreignKey: "userId", as: "user" });
User.hasMany(Reservation, { foreignKey: "userId" });

module.exports = Reservation;
