
const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      required: [true, "Patient is required"],
    },

    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      required: [true, "Doctor is required"],
    },

    appointmentDate: {
      type: Date,
      required: [true, "Appointment date is required"],
    },

    startTime: {
      type: String,
      required: [true, "Start time is required"],
      match: /^([01]\d|2[0-3]):([0-5]\d)$/,
    },

    endTime: {
      type: String,
      required: [true, "End time is required"],
      match: /^([01]\d|2[0-3]):([0-5]\d)$/,
    },

    reason: {
      type: String,
      required: [true, "Appointment reason is required"],
      trim: true,
      maxlength: 500,
    },

    status: {
      type: String,
      enum: [
        "Pending",
        "Confirmed",
        "Checked-In",
        "In Progress",
        "Completed",
        "Cancelled",
        "No-Show",
      ],
      default: "Pending",
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  {
    timestamps: true,
  }
);

// Validate appointment time
appointmentSchema.pre("validate", function () {
  if (this.startTime && this.endTime) {
    if (this.endTime <= this.startTime) {
      this.invalidate(
        "endTime",
        "End time must be after start time."
      );
    }
  }
});

// Prevent overlapping active appointments
appointmentSchema.index({
  doctor: 1,
  appointmentDate: 1,
  startTime: 1,
});

module.exports = mongoose.model(
  "Appointment",
  appointmentSchema
);
