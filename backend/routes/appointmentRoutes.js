
const express = require("express");
const router = express.Router();

const {
  createAppointment,
  getAllAppointments,
  getAppointmentById,
  updateAppointmentStatus
} = require("../controllers/appointmentController");

const { protect, authorize } = require("../middleware/authMiddleware");

// Create appointment
router.post(
  "/",
  protect,
  authorize("Admin", "Receptionist"),
  createAppointment
);

// Get all appointments
router.get(
  "/",
  protect,
  authorize("Admin", "Receptionist", "Doctor", "Billing Staff"),
  getAllAppointments
);

// Get appointment details
router.get(
  "/:id",
  protect,
  getAppointmentById
);

// Update appointment status
router.patch(
  "/:id/status",
  protect,
  authorize("Admin", "Receptionist", "Doctor"),
  updateAppointmentStatus
);

module.exports = router;
