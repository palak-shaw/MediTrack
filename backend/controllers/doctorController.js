
const Doctor = require("../models/Doctor");
const crypto = require("crypto");

// Generate unique Doctor ID
const generateDoctorId = () => {
  const year = new Date().getFullYear();
  const uniqueCode = crypto.randomBytes(3).toString("hex").toUpperCase();

  return `DOC-${year}-${uniqueCode}`;
};


// 1. CREATE DOCTOR
exports.createDoctor = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      specialization,
      department,
      qualification,
      experience,
      consultationFee
    } = req.body;

    if (!name || !specialization) {
      return res.status(400).json({
        success: false,
        message: "Doctor name and specialization are required."
      });
    }

    // Check duplicate email if provided
    if (email) {
      const existingDoctor = await Doctor.findOne({
        email: email.toLowerCase().trim()
      });

      if (existingDoctor) {
        return res.status(409).json({
          success: false,
          message: "Doctor with this email already exists."
        });
      }
    }

    const doctor = await Doctor.create({
      doctorId: generateDoctorId(),
      name,
      email,
      phone,
      specialization,
      department,
      qualification,
      experience,
      consultationFee,
      status: "Active"
    });

    return res.status(201).json({
      success: true,
      message: "Doctor registered successfully.",
      data: doctor
    });

  } catch (error) {
    console.error("Create Doctor Error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Duplicate doctor information."
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to register doctor."
    });
  }
};


// 2. GET ALL DOCTORS
exports.getAllDoctors = async (req, res) => {
  try {
    const { search, specialization, status } = req.query;

    const filter = {};

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { doctorId: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } }
      ];
    }

    if (specialization) {
      filter.specialization = specialization;
    }

    if (status) {
      filter.status = status;
    }

    const doctors = await Doctor.find(filter).sort({
      createdAt: -1
    });

    return res.status(200).json({
      success: true,
      count: doctors.length,
      data: doctors
    });

  } catch (error) {
    console.error("Get Doctors Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch doctors."
    });
  }
};


// 3. GET DOCTOR BY ID
exports.getDoctorById = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found."
      });
    }

    return res.status(200).json({
      success: true,
      data: doctor
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch doctor."
    });
  }
};


// 4. UPDATE DOCTOR
exports.updateDoctor = async (req, res) => {
  try {
    const allowedFields = [
      "name",
      "email",
      "phone",
      "specialization",
      "department",
      "qualification",
      "experience",
      "consultationFee"
    ];

    const updateData = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    });

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update."
      });
    }

    if (updateData.email) {
      updateData.email = updateData.email.toLowerCase().trim();

      const existingDoctor = await Doctor.findOne({
        email: updateData.email,
        _id: { $ne: req.params.id }
      });

      if (existingDoctor) {
        return res.status(409).json({
          success: false,
          message: "Email already belongs to another doctor."
        });
      }
    }

    const doctor = await Doctor.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      {
        new: true,
        runValidators: true
      }
    );

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Doctor updated successfully.",
      data: doctor
    });

  } catch (error) {
    console.error("Update Doctor Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update doctor."
    });
  }
};


// 5. CHANGE DOCTOR STATUS
exports.updateDoctorStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!["Active", "Inactive"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be Active or Inactive."
      });
    }

    const doctor = await Doctor.findByIdAndUpdate(
      req.params.id,
      { status },
      {
        new: true,
        runValidators: true
      }
    );

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: `Doctor marked as ${status}.`,
      data: doctor
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update doctor status."
    });
  }
};
