
const express = require("express");
const router = express.Router();

const {
  protect,
  authorize,
} = require("../middleware/authMiddleware");

const {
  registerPatient,
  getPatients,
  getPatientById,
  getMyPatientProfile,
  updatePatient,
  getPatientByQR,
  regeneratePatientQR,
} = require("../controllers/patientController");

router.use(protect);

// Patient's own profile
router.get(
  "/my-profile",
  authorize("Patient"),
  getMyPatientProfile
);

// Registration
router.post(
  "/",
  authorize("Admin", "Receptionist"),
  registerPatient
);

// Search/list
router.get(
  "/",
  authorize("Admin", "Receptionist", "Doctor", "Billing Staff"),
  getPatients
);

// QR lookup
router.post(
  "/qr-lookup",
  authorize("Admin", "Receptionist", "Doctor"),
  getPatientByQR
);

// QR regeneration
router.post(
  "/:id/regenerate-qr",
  authorize("Admin", "Receptionist"),
  regeneratePatientQR
);

// Details
router.get(
  "/:id",
  authorize("Admin", "Receptionist", "Doctor", "Billing Staff"),
  getPatientById
);

// Update
router.patch(
  "/:id",
  authorize("Admin", "Receptionist"),
  updatePatient
);

module.exports = router;
