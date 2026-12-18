import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";

import DashboardLayout from "../../components/layout/DashboardLayout";
import PageHeader from "../../components/layout/PageHeader";
import { useAuth } from "../../context/AuthContext";
import {
  getAppointmentById,
  updateAppointmentStatus,
} from "../../services/appointmentService";

const STATUSES = [
  "Pending",
  "Confirmed",
  "Checked-In",
  "In Progress",
  "Completed",
  "Cancelled",
  "No-Show",
];

export default function AppointmentDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const canUpdateStatus = ["Admin", "Receptionist", "Doctor"].includes(
    user?.role
  );

  const [appointment, setAppointment] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  const loadAppointment = useCallback(async () => {
    try {
      setLoading(true);
      const res = await getAppointmentById(id);
      setAppointment(res.data);
      setSelectedStatus(res.data?.status || "Pending");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to load appointment."
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadAppointment();
  }, [loadAppointment]);

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    if (!selectedStatus) return;

    try {
      setUpdating(true);
      const res = await updateAppointmentStatus(id, selectedStatus);
      setAppointment((prev) => ({ ...prev, status: res.data.status }));
      toast.success("Appointment status updated.");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to update appointment status."
      );
    } finally {
      setUpdating(false);
    }
  };

  const formatStatusClass = (status) =>
    status?.toLowerCase().replace(/\s+/g, "-") || "pending";

  if (loading) {
    return (
      <DashboardLayout>
        <div className="content-card">
          <p className="table-empty">Loading appointment details...</p>
        </div>
      </DashboardLayout>
    );
  }

  if (!appointment) {
    return (
      <DashboardLayout>
        <div className="content-card">
          <p className="table-empty">Appointment not found.</p>
          <div style={{ display: "flex", justifyContent: "center" }}>
            <Link to="/appointments" className="btn btn-outline">
              <ArrowLeft size={16} />
              Back to Appointments
            </Link>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <PageHeader
        eyebrow="APPOINTMENT RECORD"
        title={appointment.patient?.fullName || "Appointment Details"}
        subtitle={`${new Date(appointment.appointmentDate).toLocaleDateString(
          "en-IN",
          {
            timeZone: "Asia/Kolkata",
            day: "2-digit",
            month: "long",
            year: "numeric",
          }
        )} · ${appointment.startTime} – ${appointment.endTime}`}
        actions={
          <Link to="/appointments" className="btn btn-outline">
            <ArrowLeft size={16} />
            Back to Appointments
          </Link>
        }
      />

      <div className="split-grid-wide">
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          <section className="detail-card">
            <h2>Consultation Information</h2>

            <div className="detail-grid">
              <div className="detail-item">
                <span>Date</span>
                <strong>
                  {new Date(appointment.appointmentDate).toLocaleDateString(
                    "en-IN",
                    {
                      timeZone: "Asia/Kolkata",
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    }
                  )}
                </strong>
              </div>

              <div className="detail-item">
                <span>Time Slot</span>
                <strong>
                  {appointment.startTime} – {appointment.endTime}
                </strong>
              </div>

              <div className="detail-item">
                <span>Current Status</span>
                <div>
                  <span
                    className={`status-badge ${formatStatusClass(
                      appointment.status
                    )}`}
                  >
                    {appointment.status}
                  </span>
                </div>
              </div>

              <div className="detail-item">
                <span>Booked On</span>
                <strong>
                  {new Date(appointment.createdAt).toLocaleDateString("en-IN")}
                </strong>
              </div>

              <div className="detail-item full-width">
                <span>Reason for Visit</span>
                <strong>{appointment.reason}</strong>
              </div>
            </div>
          </section>

          <div className="two-col-grid">
            <section className="detail-card">
              <div className="card-heading" style={{ marginBottom: "16px" }}>
                <h3>Patient</h3>
                {appointment.patient?._id && (
                  <Link
                    to={`/patients/${appointment.patient._id}`}
                    className="table-link"
                  >
                    Open Profile
                  </Link>
                )}
              </div>

              <div className="detail-grid" style={{ gridTemplateColumns: "1fr" }}>
                <div className="detail-item">
                  <span>Full Name</span>
                  <strong>{appointment.patient?.fullName || "Unknown"}</strong>
                </div>
                <div className="detail-item">
                  <span>Patient ID</span>
                  <strong>{appointment.patient?.patientId || "—"}</strong>
                </div>
                <div className="detail-item">
                  <span>Phone</span>
                  <strong>{appointment.patient?.phone || "—"}</strong>
                </div>
              </div>
            </section>

            <section className="detail-card">
              <div className="card-heading" style={{ marginBottom: "16px" }}>
                <h3>Doctor</h3>
                {appointment.doctor?._id && (
                  <Link
                    to={`/doctors/${appointment.doctor._id}`}
                    className="table-link"
                  >
                    Open Profile
                  </Link>
                )}
              </div>

              <div className="detail-grid" style={{ gridTemplateColumns: "1fr" }}>
                <div className="detail-item">
                  <span>Name</span>
                  <strong>{appointment.doctor?.name || "Unknown"}</strong>
                </div>
                <div className="detail-item">
                  <span>Specialization</span>
                  <strong>{appointment.doctor?.specialization || "—"}</strong>
                </div>
                <div className="detail-item">
                  <span>Department</span>
                  <strong>{appointment.doctor?.department || "—"}</strong>
                </div>
              </div>
            </section>
          </div>
        </div>

        <aside className="detail-card">
          <h2>Update Status</h2>
          <p
            style={{
              fontSize: "13px",
              color: "var(--text-secondary)",
              marginBottom: "18px",
            }}
          >
            Track patient progress through check-in and consultation completion.
          </p>

          {canUpdateStatus ? (
            <form
              onSubmit={handleStatusUpdate}
              style={{ display: "flex", flexDirection: "column", gap: "16px" }}
            >
              <div className="form-field">
                <label htmlFor="appt-status">Appointment Status</label>
                <select
                  id="appt-status"
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={updating || selectedStatus === appointment.status}
              >
                {updating ? "Updating..." : "Update Status"}
              </button>
            </form>
          ) : (
            <p style={{ fontSize: "13px", color: "var(--text-secondary)" }}>
              Only Admin, Receptionist, or Doctor roles can update appointment
              status.
            </p>
          )}
        </aside>
      </div>
    </DashboardLayout>
  );
}
