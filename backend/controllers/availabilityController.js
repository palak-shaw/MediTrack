
const mongoose = require("mongoose");
const Doctor = require("../models/Doctor");
const DoctorAvailability = require("../models/DoctorAvailability");

const validDays = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const isValidTime = (time) =>
  typeof time === "string" &&
  /^([01]\d|2[0-3]):[0-5]\d$/.test(time);

const isValidRange = (start, end) =>
  isValidTime(start) &&
  isValidTime(end) &&
  start < end;

// Admin: Create or update a doctor's weekly schedule
exports.saveAvailability = async (req, res) => {
  try {
    const {
      doctorId,
      dayOfWeek,
      startTime,
      endTime,
      slotDuration,
      breaks,
      isAvailable,
    } = req.body;

    if (!mongoose.isValidObjectId(doctorId)) {
      return res.status(400).json({
        success: false,
        message: "Valid MongoDB doctor ID is required.",
      });
    }

    if (!validDays.includes(dayOfWeek)) {
      return res.status(400).json({
        success: false,
        message: "Invalid day of week.",
      });
    }

    const doctor = await Doctor.findById(doctorId);

    if (!doctor || doctor.status !== "Active") {
      return res.status(404).json({
        success: false,
        message: "Active doctor not found.",
      });
    }

    const available = isAvailable !== false;

    if (available && !isValidRange(startTime, endTime)) {
      return res.status(400).json({
        success: false,
        message: "Enter valid start and end times. End must be later.",
      });
    }

    const duration = Number(slotDuration || 30);

    if (
      !Number.isInteger(duration) ||
      duration < 5 ||
      duration > 240
    ) {
      return res.status(400).json({
        success: false,
        message: "Slot duration must be between 5 and 240 minutes.",
      });
    }

    const safeBreaks = breaks || [];

    if (!Array.isArray(safeBreaks)) {
      return res.status(400).json({
        success: false,
        message: "Breaks must be an array.",
      });
    }

    for (const item of safeBreaks) {
      if (
        !item ||
        !isValidRange(item.startTime, item.endTime) ||
        item.startTime < startTime ||
        item.endTime > endTime
      ) {
        return res.status(400).json({
          success: false,
          message: "Break timings must be valid and within working hours.",
        });
      }
    }

    const sortedBreaks = [...safeBreaks].sort((a, b) =>
      a.startTime.localeCompare(b.startTime)
    );

    for (let i = 1; i < sortedBreaks.length; i++) {
      if (sortedBreaks[i].startTime < sortedBreaks[i - 1].endTime) {
        return res.status(400).json({
          success: false,
          message: "Break timings cannot overlap.",
        });
      }
    }

    const availability = await DoctorAvailability.findOneAndUpdate(
      {
        doctor: doctorId,
        dayOfWeek,
      },
      {
        $set: {
          startTime: available ? startTime : "00:00",
          endTime: available ? endTime : "00:00",
          slotDuration: duration,
          breaks: available ? sortedBreaks : [],
          isAvailable: available,
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
      }
    ).populate("doctor", "doctorId name specialization department");

    return res.status(200).json({
      success: true,
      message: "Doctor availability saved successfully.",
      data: availability,
    });
  } catch (error) {
    console.error("Save availability error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to save doctor availability.",
    });
  }
};

// Get all schedules, optionally filter by doctor
exports.getAllAvailability = async (req, res) => {
  try {
    const filter = {};

    if (req.query.doctorId) {
      if (!mongoose.isValidObjectId(req.query.doctorId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid doctor ID.",
        });
      }

      filter.doctor = req.query.doctorId;
    }

    const schedules = await DoctorAvailability.find(filter)
      .populate("doctor", "doctorId name specialization department status")
      .sort({ dayOfWeek: 1 });

    return res.status(200).json({
      success: true,
      count: schedules.length,
      data: schedules,
    });
  } catch (error) {
    console.error("Get availability error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch doctor availability.",
    });
  }
};

// Get one doctor's weekly schedule
exports.getDoctorAvailability = async (req, res) => {
  try {
    const { doctorId } = req.params;

    if (!mongoose.isValidObjectId(doctorId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid doctor ID.",
      });
    }

    const doctor = await Doctor.findById(doctorId);

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found.",
      });
    }

    const schedules = await DoctorAvailability.find({
      doctor: doctorId,
    }).sort({ dayOfWeek: 1 });

    return res.status(200).json({
      success: true,
      doctor: {
        _id: doctor._id,
        doctorId: doctor.doctorId,
        name: doctor.name,
        specialization: doctor.specialization,
      },
      count: schedules.length,
      data: schedules,
    });
  } catch (error) {
    console.error("Get doctor schedule error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch doctor schedule.",
    });
  }
};

// Admin: Delete one schedule
exports.deleteAvailability = async (req, res) => {
  try {
    const availability = await DoctorAvailability.findByIdAndDelete(
      req.params.id
    );

    if (!availability) {
      return res.status(404).json({
        success: false,
        message: "Availability record not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Availability deleted successfully.",
    });
  } catch (error) {
    console.error("Delete availability error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete availability.",
    });
  }
};
