
const Patient = require("../models/Patient");
const Counter = require("../models/Counter");
const User = require("../models/User");
const QRCode = require("qrcode");

// Generate a unique patient ID
async function generatePatientId() {
  const year = new Date().getFullYear();

  const counter = await Counter.findByIdAndUpdate(
    `patient-${year}`,
    { $inc: { sequence: 1 } },
    { new: true, upsert: true }
  );

  return `MED-${year}-${String(counter.sequence).padStart(4, "0")}`;
}

// Register patient
exports.registerPatient = async (req, res, next) => {
  try {
    const {
      fullName,
      dateOfBirth,
      gender,
      phone,
      email,
      bloodGroup,
      address,
      emergencyContactName,
      emergencyContactPhone,
    } = req.body;

    if (
      !fullName ||
      !dateOfBirth ||
      !gender ||
      !phone ||
      !address ||
      !emergencyContactName ||
      !emergencyContactPhone
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields.",
      });
    }

    if (!/^[0-9]{10}$/.test(phone)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid 10-digit phone number.",
      });
    }

    if (!/^[0-9]{10}$/.test(emergencyContactPhone)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid emergency contact number.",
      });
    }

    const dob = new Date(dateOfBirth);

    if (Number.isNaN(dob.getTime()) || dob >= new Date()) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid date of birth.",
      });
    }

    // Link an existing patient account only when its email matches.
    let linkedUser = null;

    if (email) {
      linkedUser = await User.findOne({
        email: email.toLowerCase().trim(),
        role: "Patient",
      }).select("_id");
    }

    const patientId = await generatePatientId();

    const patient = await Patient.create({
      patientId,
      user: linkedUser?._id || null,
      fullName,
      dateOfBirth: dob,
      gender,
      phone,
      email: email || "",
      bloodGroup: bloodGroup || "Unknown",
      address,
      emergencyContactName,
      emergencyContactPhone,
      status: "Approved",
      qrCodeGenerated: true,
      registeredBy: req.user._id,
    });

    const qrCode = await QRCode.toDataURL(patient.patientId);

    res.status(201).json({
      success: true,
      message: "Patient registered successfully.",
      patient,
      qrCode,
    });
  } catch (error) {
    next(error);
  }
};

// Get all patients with search and pagination
exports.getPatients = async (req, res, next) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      100,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 10)
    );

    const search = String(req.query.search || "").trim();
    const status = String(req.query.status || "").trim();

    const filter = {};

    if (search) {
      const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        { fullName: { $regex: safeSearch, $options: "i" } },
        { patientId: { $regex: safeSearch, $options: "i" } },
        { phone: { $regex: safeSearch, $options: "i" } },
      ];
    }

    if (["Pending", "Approved", "Inactive"].includes(status)) {
      filter.status = status;
    }

    const [patients, total] = await Promise.all([
      Patient.find(filter)
        .select("-__v")
        .populate("registeredBy", "name email")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      Patient.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      patients,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

// Get one patient by MongoDB ID
exports.getPatientById = async (req, res, next) => {
  try {
    const patient = await Patient.findById(req.params.id)
      .select("-__v")
      .populate("registeredBy", "name email");

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found.",
      });
    }

    res.json({ success: true, patient });
  } catch (error) {
    next(error);
  }
};

// Get logged-in patient's own profile
exports.getMyPatientProfile = async (req, res, next) => {
  try {
    const patient = await Patient.findOne({ user: req.user._id })
      .select("-__v");

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "No patient profile is linked to this account.",
      });
    }

    res.json({ success: true, patient });
  } catch (error) {
    next(error);
  }
};

// Update patient
exports.updatePatient = async (req, res, next) => {
  try {
    const allowedFields = [
      "fullName",
      "dateOfBirth",
      "gender",
      "phone",
      "email",
      "bloodGroup",
      "address",
      "emergencyContactName",
      "emergencyContactPhone",
      "status",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (updates.phone && !/^[0-9]{10}$/.test(updates.phone)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid 10-digit phone number.",
      });
    }

    if (
      updates.emergencyContactPhone &&
      !/^[0-9]{10}$/.test(updates.emergencyContactPhone)
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid emergency contact number.",
      });
    }

    if (
      updates.dateOfBirth &&
      (!Number.isFinite(new Date(updates.dateOfBirth).getTime()) ||
        new Date(updates.dateOfBirth) >= new Date())
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid date of birth.",
      });
    }

    if (
      updates.status &&
      !["Pending", "Approved", "Inactive"].includes(updates.status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid patient status.",
      });
    }

    const patient = await Patient.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found.",
      });
    }

    res.json({
      success: true,
      message: "Patient updated successfully.",
      patient,
    });
  } catch (error) {
    next(error);
  }
};

// Find a patient using QR payload
exports.getPatientByQR = async (req, res, next) => {
  try {
    const { patientId } = req.body;

    if (
      typeof patientId !== "string" ||
      !/^MED-\d{4}-\d{4,}$/.test(patientId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid patient QR code.",
      });
    }

    const patient = await Patient.findOne({ patientId }).select("-__v");

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "No patient found for this QR code.",
      });
    }

    res.json({
      success: true,
      patient,
    });
  } catch (error) {
    next(error);
  }
};

// Generate QR again if required
exports.regeneratePatientQR = async (req, res, next) => {
  try {
    const patient = await Patient.findById(req.params.id);

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found.",
      });
    }

    const qrCode = await QRCode.toDataURL(patient.patientId);

    res.json({
      success: true,
      patientId: patient.patientId,
      qrCode,
    });
  } catch (error) {
    next(error);
  }
};
