
const express = require("express");

const {
  getDashboardStats,
  getRevenueOverview,
  getAppointmentOverview,
} = require("../controllers/dashboardController");

const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

const router = express.Router();

// Only Admin can access administrative analytics
router.use(protect, authorize("Admin"));

router.get("/stats", getDashboardStats);
router.get("/revenue", getRevenueOverview);
router.get("/appointments", getAppointmentOverview);

module.exports = router;
