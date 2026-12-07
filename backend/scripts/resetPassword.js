require("dotenv").config({ path: require("path").join(__dirname, "../.env") });
const bcrypt = require("bcryptjs");
const sequelize = require("../db");
const User = require("../models/User");
require("../models/Reservation");

sequelize.sync().then(async () => {
  const user = await User.findOne({ where: { email: "johnnymugisha295@gmail.com" } });
  if (!user) {
    console.log("User not found");
    process.exit(1);
  }
  await user.update({ password: bcrypt.hashSync("1234", 10) });
  console.log("✓ Password reset to: 1234");
  console.log("✓ Role:", user.role);
  process.exit(0);
});
