
const express = require("express");
const router = express.Router();

const {
  saveAvailability,
  getAllAvailability,
  getDoctorAvailability,
  deleteAvailability,
} = require("../controllers/availabilityController");

const {
  protect,
  authorize,
} = require("../middleware/authMiddleware");
// Admin can configure schedules
router.post(
  "/",
  protect,
  authorize("Admin"),
  saveAvailability
);

// Admin, Receptionist and Doctor can view schedules
router.get(
  "/",
  protect,
  authorize("Admin", "Receptionist", "Doctor"),
  getAllAvailability
);

router.get(
  "/doctor/:doctorId",
  protect,
  authorize("Admin", "Receptionist", "Doctor"),
  getDoctorAvailability
);

router.delete(
  "/:id",
  protect,
  authorize("Admin"),
  deleteAvailability
);

module.exports = router;
