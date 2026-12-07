require("dotenv").config({ path: require("path").join(__dirname, "../.env") });
const bcrypt = require("bcryptjs");
const sequelize = require("../db");
const User = require("../models/User");
require("../models/Reservation");

const users = [
  // Admin
  { name: "Fiacre Mugisha", email: "johnnymugisha295@gmail.com", password: "1234", role: "admin" },
  // Customers
  { name: "Customer 1", email: "customer1@fiacre.rw", password: "pass1234", role: "user" },
  { name: "Customer 2", email: "customer2@fiacre.rw", password: "pass1234", role: "user" },
  { name: "Customer 3", email: "customer3@fiacre.rw", password: "pass1234", role: "user" },
  { name: "Customer 4", email: "customer4@fiacre.rw", password: "pass1234", role: "user" },
];

sequelize.sync().then(async () => {
  for (const u of users) {
    const existing = await User.findOne({ where: { email: u.email } });
    if (existing) {
      console.log(`⚠️  Already exists: ${u.email}`);
      continue;
    }
    const hashed = await bcrypt.hash(u.password, 10);
    await User.create({ ...u, password: hashed });
    console.log(`✓ Created: ${u.name} (${u.email})`);
  }
  console.log("\nDone!");
  process.exit(0);
});
