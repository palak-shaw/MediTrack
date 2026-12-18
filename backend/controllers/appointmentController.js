const Appointment = require("../models/Appointment");
const Patient = require("../models/Patient");
const Doctor = require("../models/Doctor");

// CREATE APPOINTMENT
exports.createAppointment = async (req, res) => {
  try {
    const {
      patient,
      doctor,
      appointmentDate,
      startTime,
      endTime,
      reason
    } = req.body;

    if (
      !patient ||
      !doctor ||
      !appointmentDate ||
      !startTime ||
      !endTime ||
      !reason
    ) {
      return res.status(400).json({
        success: false,
        message: "All appointment fields are required."
      });
    }

    // Validate patient
    const patientExists = await Patient.findById(patient);

    if (!patientExists) {
      return res.status(404).json({
        success: false,
        message: "Patient not found."
      });
    }

    // Validate doctor
    const doctorExists = await Doctor.findById(doctor);

    if (!doctorExists || doctorExists.status !== "Active") {
      return res.status(404).json({
        success: false,
        message: "Active doctor not found."
      });
    }

    // Validate date
    const date = new Date(appointmentDate);

    if (Number.isNaN(date.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment date."
      });
    }

    // Normalize date to midnight UTC
    const normalizedDate = new Date(
      Date.UTC(
        date.getUTCFullYear(),
        date.getUTCMonth(),
        date.getUTCDate()
      )
    );

    const today = new Date();
    const todayUTC = Date.UTC(
      today.getUTCFullYear(),
      today.getUTCMonth(),
      today.getUTCDate()
    );

    if (normalizedDate.getTime() < todayUTC) {
      return res.status(400).json({
        success: false,
        message: "Past appointment dates are not allowed."
      });
    }

    // Validate time format
    const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;

    if (
      !timeRegex.test(startTime) ||
      !timeRegex.test(endTime) ||
      endTime <= startTime
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment time."
      });
    }

    // Check for existing active appointment
    const existingAppointment = await Appointment.findOne({
      doctor,
      appointmentDate: normalizedDate,
      startTime,
      status: {
        $in: [
          "Pending",
          "Confirmed",
          "Checked-In",
          "In Progress"
        ]
      }
    });

    if (existingAppointment) {
      return res.status(409).json({
        success: false,
        message: "Doctor is already booked for this time slot."
      });
    }

    // Create appointment
    const appointment = await Appointment.create({
      patient,
      doctor,
      appointmentDate: normalizedDate,
      startTime,
      endTime,
      reason,
      createdBy: req.user?._id
    });

    const populatedAppointment =
      await Appointment.findById(appointment._id)
        .populate("patient", "fullName patientId phone")
        .populate("doctor", "name specialization");

    return res.status(201).json({
      success: true,
      message: "Appointment created successfully.",
      data: populatedAppointment
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This doctor is already booked for this slot."
      });
    }

    console.error("Create Appointment Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create appointment."
    });
  }
};


// GET ALL APPOINTMENTS
exports.getAllAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find()
      .populate("patient", "fullName patientId phone")
      .populate("doctor", "name specialization")
      .sort({ appointmentDate: -1, startTime: 1 });

    return res.status(200).json({
      success: true,
      count: appointments.length,
      data: appointments
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch appointments."
    });
  }
};


// GET SINGLE APPOINTMENT
exports.getAppointmentById = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate("patient")
      .populate("doctor");

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found."
      });
    }

    return res.status(200).json({
      success: true,
      data: appointment
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch appointment."
    });
  }
};


// UPDATE APPOINTMENT STATUS
exports.updateAppointmentStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "Pending",
      "Confirmed",
      "Checked-In",
      "In Progress",
      "Completed",
      "Cancelled",
      "No-Show"
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment status."
      });
    }

    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Appointment status updated.",
      data: appointment
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update appointment."
    });
  }
};
