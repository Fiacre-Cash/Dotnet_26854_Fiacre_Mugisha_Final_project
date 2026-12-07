const router = require("express").Router();
const { Op } = require("sequelize");
const Reservation = require("../models/Reservation");
const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

router.use(authMiddleware);

// POST / — create reservation
router.post("/", async (req, res) => {
  try {
    const {
      fullName,
      email,
      phone,
      date,
      time,
      guests,
      seating,
      occasion,
      specialRequests,
      paymentMethod,
      paymentAccount,
      paymentStatus,
      paymentNote,
    } = req.body;
    if (!fullName || !email || !phone || !date || !time || !guests)
      return res.status(400).json({ message: "Please fill in all required fields" });

    const count = await Reservation.count({ where: { date, time } });
    if (count >= 5)
      return res.status(400).json({ message: "No tables available for this slot" });

    const refNumber = "FE-" + Date.now().toString(36).toUpperCase();
    const reservation = await Reservation.create({
      fullName, email, phone, date, time,
      guests: parseInt(guests),
      seating: seating || "any",
      occasion: occasion || "",
      specialRequests: specialRequests || "",
      status: "pending",
      paymentMethod: paymentMethod || "",
      paymentAccount: paymentAccount || "",
      paymentStatus: paymentStatus || "unpaid",
      paymentNote: paymentNote || "",
      refNumber,
      userId: req.user.id,
    });
    res.json(reservation);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// GET /my — user's own reservations
router.get("/my", async (req, res) => {
  try {
    const reservations = await Reservation.findAll({
      where: { userId: req.user.id },
      order: [["id", "DESC"]],
    });
    res.json(reservations);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// GET /stats — admin stats
router.get("/stats", adminMiddleware, async (req, res) => {
  try {
    const today = new Date().toISOString().split("T")[0];
    const now = new Date();
    const dayOfWeek = now.getDay();
    const monday = new Date(now);
    monday.setDate(now.getDate() - ((dayOfWeek + 6) % 7));
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    const mondayStr = monday.toISOString().split("T")[0];
    const sundayStr = sunday.toISOString().split("T")[0];

    // Saturday and Sunday dates this week
    const saturday = new Date(monday);
    saturday.setDate(monday.getDate() + 5);
    const satStr = saturday.toISOString().split("T")[0];
    const sunStr = sundayStr;

    const [tonightCount, weeklyCovers, pendingCount, weekendBookings, weekendCapacity] = await Promise.all([
      Reservation.count({ where: { date: today } }),
      Reservation.sum("guests", { where: { date: { [Op.between]: [mondayStr, sundayStr] } } }),
      Reservation.count({ where: { status: "pending" } }),
      Reservation.count({ where: { date: { [Op.in]: [satStr, sunStr] } } }),
      Promise.resolve(50), // max weekend capacity
    ]);

    res.json({
      tonightCount,
      weeklyCovers: weeklyCovers || 0,
      pendingCount,
      weekendOccupancy: Math.round((weekendBookings / weekendCapacity) * 100),
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// GET / — admin only, all reservations
router.get("/", adminMiddleware, async (req, res) => {
  try {
    const { search, status, from, to } = req.query;
    const where = {};
    if (status) where.status = status;
    if (from && to) where.date = { [Op.between]: [from, to] };
    else if (from) where.date = { [Op.gte]: from };
    else if (to) where.date = { [Op.lte]: to };

    const reservations = await Reservation.findAll({
      where,
      include: [{ model: User, as: "user", attributes: ["name", "email"] }],
      order: [["date", "ASC"], ["time", "ASC"]],
    });

    let result = reservations.map((r) => ({ ...r.toJSON(), userId: r.user }));
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(r => r.fullName?.toLowerCase().includes(q) || r.email?.toLowerCase().includes(q));
    }
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// PATCH /:id/status — update status (admin)
router.patch("/:id/status", adminMiddleware, async (req, res) => {
  try {
    const reservation = await Reservation.findByPk(req.params.id);
    if (!reservation) return res.status(404).json({ message: "Reservation not found" });
    await reservation.update({ status: req.body.status });
    res.json(reservation);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// DELETE /:id — cancel reservation
router.delete("/:id", async (req, res) => {
  try {
    const reservation = await Reservation.findByPk(req.params.id);
    if (!reservation) return res.status(404).json({ message: "Reservation not found" });
    if (reservation.userId !== req.user.id && req.user.role !== "admin")
      return res.status(403).json({ message: "Forbidden" });
    await reservation.destroy();
    res.json({ message: "Cancelled" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
