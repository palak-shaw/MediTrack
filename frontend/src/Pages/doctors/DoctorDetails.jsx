import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CalendarClock, Edit3 } from "lucide-react";
import { toast } from "sonner";

import DashboardLayout from "../../components/layout/DashboardLayout";
import PageHeader from "../../components/layout/PageHeader";
import { useAuth } from "../../context/AuthContext";
import {
  getDoctorById,
  updateDoctor,
  updateDoctorStatus,
} from "../../services/doctorService";
import { getDoctorAvailability } from "../../services/availabilityService";

const SPECIALIZATIONS = [
  "Cardiology",
  "Neurology",
  "Orthopedics",
  "Dermatology",
  "Pediatrics",
  "Gynecology",
  "General Medicine",
  "ENT",
  "Ophthalmology",
  "Dentistry",
  "Other",
];

const DAY_ORDER = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export default function DoctorDetails() {
  const { id } = useParams();
  const { user } = useAuth();

  const isAdmin = user?.role === "Admin";
  const canViewAvailability = ["Admin", "Receptionist", "Doctor"].includes(
    user?.role
  );

  const [doctor, setDoctor] = useState(null);
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({});

  const syncForm = (data) => {
    setForm({
      name: data.name || "",
      email: data.email || "",
      phone: data.phone || "",
      specialization: data.specialization || "",
      department: data.department || "",
      qualification: data.qualification || "",
      experience: data.experience ?? 0,
      consultationFee: data.consultationFee ?? 0,
    });
  };

  const loadDoctor = useCallback(async () => {
    try {
      setLoading(true);
      const docRes = await getDoctorById(id);
      setDoctor(docRes.data);
      syncForm(docRes.data);

      if (canViewAvailability) {
        const availRes = await getDoctorAvailability(id);
        const sorted = [...(availRes.data || [])].sort(
          (a, b) =>
            DAY_ORDER.indexOf(a.dayOfWeek) - DAY_ORDER.indexOf(b.dayOfWeek)
        );
        setSchedules(sorted);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to load doctor.");
    } finally {
      setLoading(false);
    }
  }, [id, canViewAvailability]);

  useEffect(() => {
    loadDoctor();
  }, [loadDoctor]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const payload = {
        ...form,
        experience: Number(form.experience || 0),
        consultationFee: Number(form.consultationFee || 0),
      };
      const result = await updateDoctor(doctor._id, payload);
      setDoctor(result.data);
      syncForm(result.data);
      setEditing(false);
      toast.success("Doctor updated successfully.");
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to update doctor.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async () => {
    const newStatus = doctor.status === "Active" ? "Inactive" : "Active";
    try {
      setSaving(true);
      const result = await updateDoctorStatus(doctor._id, newStatus);
      setDoctor(result.data);
      toast.success(`Doctor marked as ${newStatus}.`);
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Unable to update doctor status."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="content-card">
          <p className="table-empty">Loading doctor profile...</p>
        </div>
      </DashboardLayout>
    );
  }

  if (!doctor) {
    return (
      <DashboardLayout>
        <div className="content-card">
          <p className="table-empty">Doctor not found.</p>
          <div style={{ display: "flex", justifyContent: "center" }}>
            <Link to="/doctors" className="btn btn-outline">
              <ArrowLeft size={16} />
              Back to Doctors
            </Link>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <PageHeader
        eyebrow="DOCTOR PROFILE"
        title={doctor.name}
        subtitle={`${doctor.doctorId || ""} · ${doctor.specialization}`}
        actions={
          <>
            <Link to="/doctors" className="btn btn-outline">
              <ArrowLeft size={16} />
              Back
            </Link>

            {canViewAvailability && (
              <Link
                to={`/availability?doctorId=${doctor._id}`}
                className="btn btn-secondary"
              >
                <CalendarClock size={16} />
                Schedule
              </Link>
            )}

            {isAdmin && (
              <>
                <button
                  type="button"
                  className="btn btn-outline"
                  disabled={saving}
                  onClick={handleToggleStatus}
                >
                  {doctor.status === "Active" ? "Deactivate" : "Activate"}
                </button>

                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    syncForm(doctor);
                    setEditing((prev) => !prev);
                  }}
                >
                  <Edit3 size={16} />
                  {editing ? "Cancel Edit" : "Edit Doctor"}
                </button>
              </>
            )}
          </>
        }
      />

      {editing && isAdmin ? (
        <form className="form-card" onSubmit={handleSave}>
          <section className="form-section">
            <h2>Edit Doctor Details</h2>

            <div className="form-grid">
              <div className="form-field">
                <label>Doctor Name *</label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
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
                <label>Phone</label>
                <input
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                />
              </div>

              <div className="form-field">
                <label>Qualification</label>
                <input
                  name="qualification"
                  value={form.qualification}
                  onChange={handleChange}
                />
              </div>

              <div className="form-field">
                <label>Specialization *</label>
                <select
                  name="specialization"
                  value={form.specialization}
                  onChange={handleChange}
                  required
                >
                  {SPECIALIZATIONS.map((spec) => (
                    <option key={spec} value={spec}>
                      {spec}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label>Department</label>
                <input
                  name="department"
                  value={form.department}
                  onChange={handleChange}
                />
              </div>

              <div className="form-field">
                <label>Experience (Years)</label>
                <input
                  type="number"
                  min="0"
                  name="experience"
                  value={form.experience}
                  onChange={handleChange}
                />
              </div>

              <div className="form-field">
                <label>Consultation Fee (₹)</label>
                <input
                  type="number"
                  min="0"
                  name="consultationFee"
                  value={form.consultationFee}
                  onChange={handleChange}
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
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          <section className="detail-card">
            <h2>Doctor Information</h2>

            <div className="detail-grid cols-3">
              <div className="detail-item">
                <span>Doctor ID</span>
                <strong>{doctor.doctorId || doctor._id}</strong>
              </div>

              <div className="detail-item">
                <span>Status</span>
                <div>
                  <span
                    className={`status-badge ${doctor.status?.toLowerCase()}`}
                  >
                    {doctor.status}
                  </span>
                </div>
              </div>

              <div className="detail-item">
                <span>Specialization</span>
                <strong>{doctor.specialization}</strong>
              </div>

              <div className="detail-item">
                <span>Department</span>
                <strong>{doctor.department || "Not specified"}</strong>
              </div>

              <div className="detail-item">
                <span>Qualification</span>
                <strong>{doctor.qualification || "Not specified"}</strong>
              </div>

              <div className="detail-item">
                <span>Experience</span>
                <strong>{doctor.experience || 0} years</strong>
              </div>

              <div className="detail-item">
                <span>Consultation Fee</span>
                <strong>₹{doctor.consultationFee || 0}</strong>
              </div>

              <div className="detail-item">
                <span>Email</span>
                <strong>{doctor.email || "Not provided"}</strong>
              </div>

              <div className="detail-item">
                <span>Phone</span>
                <strong>{doctor.phone || "Not provided"}</strong>
              </div>
            </div>
          </section>

          {canViewAvailability && (
            <section className="detail-card">
              <div className="card-heading" style={{ marginBottom: "18px" }}>
                <div>
                  <h3>Weekly Availability Schedule</h3>
                  <p>Configured consulting hours and slot durations</p>
                </div>

                {isAdmin && (
                  <Link
                    to={`/availability?doctorId=${doctor._id}`}
                    className="btn btn-outline btn-sm"
                  >
                    Manage Schedule
                  </Link>
                )}
              </div>

              {schedules.length === 0 ? (
                <p style={{ fontSize: "13px", color: "var(--text-secondary)" }}>
                  No availability schedule configured yet.
                </p>
              ) : (
                <div className="schedule-days-grid">
                  {schedules.map((item) => (
                    <div className="schedule-day-card" key={item._id}>
                      <div className="schedule-day-header">
                        <strong>{item.dayOfWeek}</strong>
                        <span
                          className={`status-badge ${
                            item.isAvailable ? "active" : "inactive"
                          }`}
                        >
                          {item.isAvailable ? "Available" : "Off"}
                        </span>
                      </div>

                      {item.isAvailable && (
                        <>
                          <div style={{ fontSize: "13px" }}>
                            {item.startTime} – {item.endTime}
                          </div>
                          <div
                            style={{
                              fontSize: "12px",
                              color: "var(--text-secondary)",
                            }}
                          >
                            Slot: {item.slotDuration} mins
                            {item.breaks?.length > 0 &&
                              ` · ${item.breaks.length} break(s)`}
                          </div>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
