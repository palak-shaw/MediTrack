
require("dotenv").config();

const mongoose = require("mongoose");
const crypto = require("crypto");
const connectDB = require("../config/db");
const Doctor = require("../models/Doctor");

const doctors = [
  { name: "Dr. Kanav Khanna", specialization: "Endocrinology", department: "Endocrinology" },
  { name: "Dr. Paras Kumar Soni", specialization: "Surgical Oncology", department: "Oncology" },
  { name: "Dr. Shweta Khinder", specialization: "Pathology", department: "Pathology" },
  { name: "Dr. Atul Rai Sharma", specialization: "Orthopaedics & Joint Replacement", department: "Orthopaedics" },
  { name: "Dr. Navkiran Dhanota", specialization: "Dermatology", department: "Dermatology" },
  { name: "Dr. Gurkirat Singh", specialization: "Critical Care", department: "Critical Care" },
  { name: "Dr. B.S. Chopra", specialization: "General Medicine", department: "Medicine" },
  { name: "Dr. Tasleem Arif", specialization: "Cardiology", department: "Cardiology" },
  { name: "Dr. Harkirat Kaur", specialization: "Radiation Oncology", department: "Radiation Oncology" },
  { name: "Dr. Jatinder Arora", specialization: "Medical Oncology", department: "Oncology" },
  { name: "Dr. Anchal Aggarwal", specialization: "Radiation Oncology", department: "Radiation Oncology" },
  { name: "Dr. Manbachan Singh Bedi", specialization: "Neurosurgery & Spine Surgery", department: "Neurosurgery" },
  { name: "Dr. Anubha Bharthuar", specialization: "Medical Oncology & Haematology", department: "Oncology" },
  { name: "Dr. Manish Sharma", specialization: "General, Laparoscopic & Robotic Surgery", department: "General Surgery" },
  { name: "Dr. Bhavini Gumber", specialization: "Gynaecology & IVF", department: "Gynaecology" },
  { name: "Dr. Pooja Kiran", specialization: "Gynaecology & Obstetrics", department: "Gynaecology" },
  { name: "Dr. Harkirat Kaur", specialization: "Radiology", department: "Radiology" },
  { name: "Dr. Amit Saklani", specialization: "Medical Oncology", department: "Oncology" },
  { name: "Dr. Ramandeep Kaur", specialization: "ENT & Head and Neck Surgery", department: "ENT" },
  { name: "Dr. Ramandeep Kaur (Derma)", specialization: "Dermatology", department: "Dermatology" },
  { name: "Dr. S.K. Sharma", specialization: "General & Laparoscopic Surgery", department: "General Surgery" },
  { name: "Dr. Seema Sood", specialization: "Dermatology & Cosmetology", department: "Dermatology" },
  { name: "Dr. Shamit Chopra", specialization: "Head & Neck Surgery", department: "Surgery" },
  { name: "Dr. Shikha Chawla", specialization: "Radiation Oncology", department: "Radiation Oncology" },
  { name: "Dr. Simarpreet Kaur", specialization: "Pathology", department: "Pathology" },
  { name: "Dr. Sofiya Rabye", specialization: "Microbiology", department: "Microbiology" },
  { name: "Dr. Mrs. Sushma Chopra", specialization: "Internal Medicine", department: "Medicine" },
  { name: "Dr. Swapan Sood", specialization: "Urology & Kidney Transplant", department: "Urology" },
  { name: "Dr. Sanyam Nandwani", specialization: "Urology & Kidney Transplant", department: "Urology" },
  { name: "Dr. Kamal Sachdeva", specialization: "Urology & Kidney Transplant", department: "Urology" },
  { name: "Dr. Sapna", specialization: "Nephrology", department: "Nephrology" },
  { name: "Dr. Varun Gupta", specialization: "Gastroenterology & Hepatology", department: "Gastroenterology" },
  { name: "Dr. Vinod Kumar Trakroo", specialization: "General Physician", department: "Medicine" },
  { name: "Dietician Alisha", specialization: "Dietitian", department: "Nutrition" },
  { name: "Dr. Sourabh Bhateja", specialization: "Anaesthesiology & Pain Management", department: "Anaesthesiology" },
  { name: "Dr. Yasir Razak", specialization: "Anaesthesiology & Pain Management", department: "Anaesthesiology" },
  { name: "Dr. Janisha Paul", specialization: "Internal Medicine & Gastroenterology", department: "Medicine" },
  { name: "Dr. Ishita Rally", specialization: "Radiology", department: "Radiology" },
  { name: "Dr. Anirudh Goyal", specialization: "Gastroenterology & Bariatric Surgery", department: "Gastroenterology" },
  { name: "Dt Meenakshi", specialization: "Clinical Dietitian", department: "Nutrition" },
  { name: "Dr. Vishal Bhandari", specialization: "Interventional Cardiology", department: "Cardiology" }
];

const generateDoctorId = () => {
  const year = new Date().getFullYear();
  const code = crypto.randomBytes(4).toString("hex").toUpperCase();

  return `DOC-${year}-${code}`;
};

const seedDoctors = async () => {
  try {
    await connectDB();

    let inserted = 0;
    let skipped = 0;

    for (const doctorData of doctors) {
      // Same name + specialization means same doctor record
      const existingDoctor = await Doctor.findOne({
        name: doctorData.name,
        specialization: doctorData.specialization
      });

      if (existingDoctor) {
        skipped++;
        console.log(`Already exists: ${doctorData.name}`);
        continue;
      }

      await Doctor.create({
        ...doctorData,
        doctorId: generateDoctorId(),
        status: "Active",
        experience: 0,
        consultationFee: 0
      });

      inserted++;
      console.log(`Added: ${doctorData.name}`);
    }

    console.log("\nDoctor seeding completed!");
    console.log(`Total in seed list: ${doctors.length}`);
    console.log(`New doctors inserted: ${inserted}`);
    console.log(`Already existed: ${skipped}`);

  } catch (error) {
    console.error("Doctor seeding failed:", error);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
};

seedDoctors();
