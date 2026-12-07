require("dotenv").config({ path: require("path").join(__dirname, "../.env") });
const sequelize = require("../db");
const User = require("../models/User");
require("../models/Reservation"); // register association

const email = process.argv[2];

if (!email) {
  console.log("Usage: node scripts/makeAdmin.js <email>");
  process.exit(1);
}

sequelize.sync().then(async () => {
  const user = await User.findOne({ where: { email } });
  if (!user) {
    console.log(`No user found with email: ${email}`);
    process.exit(1);
  }
  await user.update({ role: "admin" });
  console.log(`✓ ${email} is now an admin`);
  process.exit(0);
});
