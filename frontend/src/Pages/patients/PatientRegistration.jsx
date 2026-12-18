import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Printer } from "lucide-react";
import { toast } from "sonner";

import DashboardLayout from "../../components/layout/DashboardLayout";
import PageHeader from "../../components/layout/PageHeader";
import patientService from "../../services/patientService";
import patelLogo from "../../assets/logo/patel-hospital-logo.png";
import "../../styles/patients.css";

const initialForm = {
  fullName: "",
  dateOfBirth: "",
  gender: "",
  phone: "",
  email: "",
  bloodGroup: "Unknown",
  address: "",
  emergencyContactName: "",
  emergencyContactPhone: "",
};

export default function PatientRegistration() {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [registeredPatient, setRegisteredPatient] = useState(null);

  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      form.phone.length !== 10 ||
      form.emergencyContactPhone.length !== 10
    ) {
      toast.error("Phone numbers must contain 10 digits.");
      return;
    }

    try {
      setLoading(true);
      const result = await patientService.register(form);
      setRegisteredPatient(result);
      setForm(initialForm);
      toast.success("Patient registered successfully!");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Patient registration failed."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <PageHeader
        eyebrow="PATIENT MANAGEMENT"
        title="Register New Patient"
        subtitle="Enter patient details to create a MediTrack registration and QR card."
        actions={
          <Link to="/patients" className="btn btn-outline">
            <ArrowLeft size={16} />
            Back to Patients
          </Link>
        }
      />

      {registeredPatient && (
        <section className="registered-success">
          <div>
            <div className="registered-print-brand">
              <img
                src={patelLogo}
                alt="Patel Hospital"
                className="registered-print-logo"
              />
              <div>
                <strong style={{ fontSize: "13px", color: "var(--heading-color)", display: "block" }}>
                  MediTrack Patient Pass
                </strong>
                <span style={{ fontSize: "11px", color: "var(--text-secondary)" }}>
                  Patel Hospital · Civil Lines, Jalandhar
                </span>
              </div>
            </div>

            <h2>Registration Successful</h2>
            <p>
              Patient ID: <strong>{registeredPatient.patient.patientId}</strong>
            </p>
            <p>Name: {registeredPatient.patient.fullName}</p>
            <div className="registered-success-actions" style={{ marginTop: "14px" }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => window.print()}
              >
                <Printer size={15} />
                Print QR Card
              </button>

              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() =>
                  navigate(`/patients/${registeredPatient.patient._id}`)
                }
              >
                View Profile
              </button>

              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => navigate("/patients")}
              >
                Patient List
              </button>
            </div>
          </div>

          <img
            src={registeredPatient.qrCode}
            alt="Patient QR Code"
            className="patient-qr-image"
          />
        </section>
      )}

      <form className="form-card" onSubmit={handleSubmit}>
        <section className="form-section">
          <h2>Personal Information</h2>

          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="fullName">Full Name *</label>
              <input
                id="fullName"
                name="fullName"
                value={form.fullName}
                onChange={handleChange}
                required
                maxLength={100}
                placeholder="Enter full name"
              />
            </div>

            <div className="form-field">
              <label htmlFor="dateOfBirth">Date of Birth *</label>
              <input
                id="dateOfBirth"
                type="date"
                name="dateOfBirth"
                value={form.dateOfBirth}
                onChange={handleChange}
                max={new Date().toISOString().slice(0, 10)}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="gender">Gender *</label>
              <select
                id="gender"
                name="gender"
                value={form.gender}
                onChange={handleChange}
                required
              >
                <option value="">Select gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="bloodGroup">Blood Group</label>
              <select
                id="bloodGroup"
                name="bloodGroup"
                value={form.bloodGroup}
                onChange={handleChange}
              >
                {[
                  "Unknown",
                  "A+",
                  "A-",
                  "B+",
                  "B-",
                  "AB+",
                  "AB-",
                  "O+",
                  "O-",
                ].map((group) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        <section className="form-section">
          <h2>Contact Information</h2>

          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="phone">Phone Number *</label>
              <input
                id="phone"
                type="tel"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                maxLength={10}
                pattern="[0-9]{10}"
                required
                placeholder="10-digit phone number"
              />
            </div>

            <div className="form-field">
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="patient@example.com"
              />
            </div>

            <div className="form-field full-width">
              <label htmlFor="address">Address *</label>
              <textarea
                id="address"
                name="address"
                value={form.address}
                onChange={handleChange}
                required
                maxLength={500}
                rows={3}
                placeholder="Enter complete address"
              />
            </div>
          </div>
        </section>

        <section className="form-section">
          <h2>Emergency Contact</h2>

          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="emergencyContactName">Contact Person Name *</label>
              <input
                id="emergencyContactName"
                name="emergencyContactName"
                value={form.emergencyContactName}
                onChange={handleChange}
                required
                placeholder="Emergency contact name"
              />
            </div>

            <div className="form-field">
              <label htmlFor="emergencyContactPhone">Emergency Phone *</label>
              <input
                id="emergencyContactPhone"
                type="tel"
                name="emergencyContactPhone"
                value={form.emergencyContactPhone}
                onChange={handleChange}
                maxLength={10}
                pattern="[0-9]{10}"
                required
                placeholder="10-digit phone number"
              />
            </div>
          </div>
        </section>

        <div className="form-actions">
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => setForm(initialForm)}
          >
            Reset
          </button>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? "Registering..." : "Register Patient"}
          </button>
        </div>
      </form>
    </DashboardLayout>
  );
}
