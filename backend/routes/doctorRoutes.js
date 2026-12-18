
const express = require("express");
const router = express.Router();

const {
  createDoctor,
  getAllDoctors,
  getDoctorById,
  updateDoctor,
  updateDoctorStatus
} = require("../controllers/doctorController");

const {
  protect,
  authorize
} = require("../middleware/authMiddleware");

// Create doctor - Admin only
router.post(
  "/",
  protect,
  authorize("Admin"),
  createDoctor
);

// Get all doctors
router.get(
  "/",
  protect,
  authorize("Admin", "Receptionist", "Doctor", "Billing Staff"),
  getAllDoctors
);

// Get doctor details
router.get(
  "/:id",
  protect,
  getDoctorById
);

// Update doctor - Admin only
router.patch(
  "/:id",
  protect,
  authorize("Admin"),
  updateDoctor
);

// Activate / Deactivate doctor - Admin only
router.patch(
  "/:id/status",
  protect,
  authorize("Admin"),
  updateDoctorStatus
);

module.exports = router;
