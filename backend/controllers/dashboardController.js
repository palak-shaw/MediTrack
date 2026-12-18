const Patient = require("../models/Patient");
const Doctor = require("../models/Doctor");
const Appointment = require("../models/Appointment");
const Bill = require("../models/Bill");

const TIMEZONE = "Asia/Kolkata";

const getISTDayRange = () => {
  const now = new Date();

  const istDate = new Date(
    now.toLocaleString("en-US", {
      timeZone: TIMEZONE,
    })
  );

  const start = new Date(
    Date.UTC(
      istDate.getFullYear(),
      istDate.getMonth(),
      istDate.getDate()
    ) - 330 * 60 * 1000
  );

  const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);

  return { start, end };
};

const getMonthlyStart = () => {
  const now = new Date();

  const istDate = new Date(
    now.toLocaleString("en-US", {
      timeZone: TIMEZONE,
    })
  );

  return new Date(
    Date.UTC(
      istDate.getFullYear(),
      istDate.getMonth() - 5,
      1
    ) - 330 * 60 * 1000
  );
};

// 1. Main dashboard statistics
exports.getDashboardStats = async (req, res, next) => {
  try {
    const { start, end } = getISTDayRange();

    const [
      totalPatients,
      totalDoctors,
      todayAppointments,
      totalAppointments,
      revenueResult,
      pendingPayments,
      recentAppointments,
    ] = await Promise.all([
      Patient.countDocuments({ status: "Approved" }),

      Doctor.countDocuments({ status: "Active" }),

      Appointment.countDocuments({
        appointmentDate: {
          $gte: start,
          $lt: end,
        },
        status: {
          $nin: ["Cancelled", "No-Show"],
        },
      }),

      Appointment.countDocuments(),

      Bill.aggregate([
        {
          $group: {
            _id: null,
            total: { $sum: "$amountPaid" },
          },
        },
      ]),

      Bill.aggregate([
        {
          $match: {
            status: {
              $in: ["Pending", "Partially Paid"],
            },
          },
        },
        {
          $group: {
            _id: null,
            total: {
              $sum: {
                $subtract: ["$totalAmount", "$amountPaid"],
              },
            },
          },
        },
      ]),

      Appointment.find()
        .populate("patient", "fullName patientId")
        .populate("doctor", "name specialization")
        .sort({ appointmentDate: -1 })
        .limit(5)
        .lean(),
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalPatients,
        totalDoctors,
        todayAppointments,
        totalAppointments,
        totalRevenue: revenueResult[0]?.total || 0,
        pendingPayments: pendingPayments[0]?.total || 0,
        recentAppointments,
      },
    });
  } catch (error) {
    next(error);
  }
};

// 2. Monthly revenue aggregation
exports.getRevenueOverview = async (req, res, next) => {
  try {
    const startDate = getMonthlyStart();

    const revenue = await Bill.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m",
              date: "$createdAt",
              timezone: TIMEZONE,
            },
          },
          revenue: {
            $sum: "$amountPaid",
          },
        },
      },
      {
        $sort: { _id: 1 },
      },
      {
        $project: {
          _id: 0,
          month: "$_id",
          revenue: 1,
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: revenue,
    });
  } catch (error) {
    next(error);
  }
};

// 3. Monthly appointment aggregation
exports.getAppointmentOverview = async (req, res, next) => {
  try {
    const startDate = getMonthlyStart();

    const appointments = await Appointment.aggregate([
      {
        $match: {
          appointmentDate: {
            $gte: startDate,
          },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m",
              date: "$appointmentDate",
              timezone: TIMEZONE,
            },
          },
          total: { $sum: 1 },
        },
      },
      {
        $sort: { _id: 1 },
      },
      {
        $project: {
          _id: 0,
          month: "$_id",
          total: 1,
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: appointments,
    });
  } catch (error) {
    next(error);
  }
};