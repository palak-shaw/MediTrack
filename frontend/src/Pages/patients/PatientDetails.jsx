import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CalendarPlus, Edit3, QrCode } from "lucide-react";
import { toast } from "sonner";

import DashboardLayout from "../../components/layout/DashboardLayout";
import PageHeader from "../../components/layout/PageHeader";
import { useAuth } from "../../context/AuthContext";
import patientService from "../../services/patientService";
import "../../styles/patients.css";

export default function PatientDetails() {
  const { id } = useParams();
  const { user } = useAuth();

  const [patient, setPatient] = useState(null);
  const [qrCode, setQrCode] = useState("");
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({});

  const canManage = ["Admin", "Receptionist"].includes(user?.role);

  const syncForm = (data) => {
    setForm({
      fullName: data.fullName || "",
      dateOfBirth: data.dateOfBirth ? data.dateOfBirth.slice(0, 10) : "",
      gender: data.gender || "Male",
      phone: data.phone || "",
      email: data.email || "",
      bloodGroup: data.bloodGroup || "Unknown",
      address: data.address || "",
      emergencyContactName: data.emergencyContactName || "",
      emergencyContactPhone: data.emergencyContactPhone || "",
      status: data.status || "Approved",
    });
  };

  const loadPatient = useCallback(async () => {
    try {
      setLoading(true);
      const result = await patientService.getById(id);
      setPatient(result.patient);
      syncForm(result.patient);
    } catch (error) {
      toast.error(error.response?.data?.message || "Patient not found.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadPatient();
  }, [loadPatient]);

  const handleRegenerateQR = async () => {
    try {
      const result = await patientService.regenerateQR(patient._id);
      setQrCode(result.qrCode);
      toast.success("QR code generated.");
    } catch (error) {
      toast.error(error.response?.data?.message || "QR generation failed.");
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const result = await patientService.update(patient._id, form);
      setPatient(result.patient);
      syncForm(result.patient);
      setEditing(false);
      toast.success("Patient details updated.");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to update patient."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="content-card">
          <p className="table-empty">Loading patient profile...</p>
        </div>
      </DashboardLayout>
    );
  }

  if (!patient) {
    return (
      <DashboardLayout>
        <div className="content-card">
          <p className="table-empty">Patient record not found.</p>
          <div style={{ display: "flex", justifyContent: "center" }}>
            <Link to="/patients" className="btn btn-outline">
              <ArrowLeft size={16} />
              Back to Patients
            </Link>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <PageHeader
        eyebrow="PATIENT PROFILE"
        title={patient.fullName}
        subtitle={`Patient ID: ${patient.patientId}`}
        actions={
          <>
            <Link to="/patients" className="btn btn-outline">
              <ArrowLeft size={16} />
              Back
            </Link>

            {canManage && (
              <>
                <Link
                  to={`/appointments/book?patientId=${patient._id}`}
                  className="btn btn-secondary"
                >
                  <CalendarPlus size={16} />
                  Book Appointment
                </Link>

                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    syncForm(patient);
                    setEditing((prev) => !prev);
                  }}
                >
                  <Edit3 size={16} />
                  {editing ? "Cancel Edit" : "Edit Patient"}
                </button>
              </>
            )}
          </>
        }
      />

      {editing && canManage ? (
        <form className="form-card" onSubmit={handleSave}>
          <section className="form-section">
            <h2>Update Patient Information</h2>

            <div className="form-grid">
              <div className="form-field">
                <label>Full Name *</label>
                <input
                  name="fullName"
                  value={form.fullName}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-field">
                <label>Date of Birth *</label>
                <input
                  type="date"
                  name="dateOfBirth"
                  value={form.dateOfBirth}
                  onChange={handleChange}
                  max={new Date().toISOString().slice(0, 10)}
                  required
                />
              </div>

              <div className="form-field">
                <label>Gender *</label>
                <select
                  name="gender"
                  value={form.gender}
                  onChange={handleChange}
                  required
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="form-field">
                <label>Blood Group</label>
                <select
                  name="bloodGroup"
                  value={form.bloodGroup}
                  onChange={handleChange}
                >
                  {["Unknown", "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(
                    (group) => (
                      <option key={group} value={group}>
                        {group}
                      </option>
                    )
                  )}
                </select>
              </div>

              <div className="form-field">
                <label>Phone Number *</label>
                <input
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  pattern="[0-9]{10}"
                  maxLength={10}
                  required
                />
              </div>

              <div className="form-field">
                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                />
              </div>

              <div className="form-field">
                <label>Status</label>
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                >
                  <option value="Approved">Approved</option>
                  <option value="Pending">Pending</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              <div className="form-field">
                <label>Emergency Contact Name *</label>
                <input
                  name="emergencyContactName"
                  value={form.emergencyContactName}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-field">
                <label>Emergency Phone *</label>
                <input
                  name="emergencyContactPhone"
                  value={form.emergencyContactPhone}
                  onChange={handleChange}
                  pattern="[0-9]{10}"
                  maxLength={10}
                  required
                />
              </div>

              <div className="form-field full-width">
                <label>Address *</label>
                <textarea
                  name="address"
                  rows={3}
                  value={form.address}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
          </section>

          <div className="form-actions">
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setEditing(false)}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      ) : (
        <div className="split-grid-wide">
          <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
            <section className="detail-card">
              <h2>Personal Information</h2>

              <div className="detail-grid">
                <div className="detail-item">
                  <span>Patient ID</span>
                  <strong>{patient.patientId}</strong>
                </div>

                <div className="detail-item">
                  <span>Status</span>
                  <div>
                    <span
                      className={`status-badge ${patient.status?.toLowerCase()}`}
                    >
                      {patient.status}
                    </span>
                  </div>
                </div>

                <div className="detail-item">
                  <span>Date of Birth</span>
                  <strong>
                    {new Date(patient.dateOfBirth).toLocaleDateString("en-IN")}
                  </strong>
                </div>

                <div className="detail-item">
                  <span>Gender</span>
                  <strong>{patient.gender}</strong>
                </div>

                <div className="detail-item">
                  <span>Phone</span>
                  <strong>{patient.phone}</strong>
                </div>

                <div className="detail-item">
                  <span>Email</span>
                  <strong>{patient.email || "Not provided"}</strong>
                </div>

                <div className="detail-item">
                  <span>Blood Group</span>
                  <strong>{patient.bloodGroup}</strong>
                </div>

                <div className="detail-item">
                  <span>Registered On</span>
                  <strong>
                    {new Date(patient.createdAt).toLocaleDateString("en-IN")}
                  </strong>
                </div>

                <div className="detail-item full-width">
                  <span>Address</span>
                  <strong>{patient.address}</strong>
                </div>
              </div>
            </section>

            <section className="detail-card">
              <h2>Emergency Contact</h2>

              <div className="detail-grid">
                <div className="detail-item">
                  <span>Contact Name</span>
                  <strong>{patient.emergencyContactName}</strong>
                </div>

                <div className="detail-item">
                  <span>Contact Phone</span>
                  <strong>{patient.emergencyContactPhone}</strong>
                </div>
              </div>
            </section>
          </div>

          <section className="detail-card">
            <h2>Patient QR Code</h2>
            <p
              style={{
                fontSize: "13px",
                color: "var(--text-secondary)",
                marginBottom: "18px",
              }}
            >
              Generate or refresh the MediTrack QR code for quick check-in and lookup.
            </p>

            {qrCode && (
              <div style={{ marginBottom: "18px" }}>
                <img
                  src={qrCode}
                  alt="Patient QR code"
                  className="patient-qr-image"
                />
              </div>
            )}

            {canManage ? (
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleRegenerateQR}
              >
                <QrCode size={16} />
                {qrCode ? "Regenerate QR Code" : "Generate QR Code"}
              </button>
            ) : (
              <p style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
                QR code generation is available to Admin and Receptionist staff.
              </p>
            )}
          </section>
        </div>
      )}
    </DashboardLayout>
  );
}
