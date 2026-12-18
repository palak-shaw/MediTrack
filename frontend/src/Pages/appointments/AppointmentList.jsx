import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  CalendarDays,
  CalendarPlus,
  CheckCircle2,
  Clock,
  RefreshCw,
  Search,
  Activity,
} from "lucide-react";
import { toast } from "sonner";

import DashboardLayout from "../../components/layout/DashboardLayout";
import PageHeader from "../../components/layout/PageHeader";
import { useAuth } from "../../context/AuthContext";
import {
  getAllAppointments,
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

export default function AppointmentList() {
  const { user } = useAuth();
  const canBook = ["Admin", "Receptionist"].includes(user?.role);
  const canUpdateStatus = ["Admin", "Receptionist", "Doctor"].includes(
    user?.role
  );

  const [appointments, setAppointments] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const loadAppointments = async () => {
    try {
      setLoading(true);
      const result = await getAllAppointments();
      setAppointments(result.data || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to load appointments."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAppointments();
  }, []);

  const filteredAppointments = useMemo(() => {
    const q = search.trim().toLowerCase();

    return appointments.filter((item) => {
      if (statusFilter && item.status !== statusFilter) return false;

      if (dateFilter) {
        const itemDate = item.appointmentDate
          ? new Date(item.appointmentDate).toISOString().slice(0, 10)
          : "";
        if (itemDate !== dateFilter) return false;
      }

      if (q) {
        const patientName = item.patient?.fullName?.toLowerCase() || "";
        const patientId = item.patient?.patientId?.toLowerCase() || "";
        const doctorName = item.doctor?.name?.toLowerCase() || "";
        const reason = item.reason?.toLowerCase() || "";
        if (
          !patientName.includes(q) &&
          !patientId.includes(q) &&
          !doctorName.includes(q) &&
          !reason.includes(q)
        ) {
          return false;
        }
      }

      return true;
    });
  }, [appointments, search, statusFilter, dateFilter]);

  const handleStatusChange = async (id, newStatus) => {
    try {
      setUpdatingId(id);
      await updateAppointmentStatus(id, newStatus);
      setAppointments((prev) =>
        prev.map((a) => (a._id === id ? { ...a, status: newStatus } : a))
      );
      toast.success(`Appointment marked as ${newStatus}.`);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to update status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "—";
    return new Date(date).toLocaleDateString("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatStatusClass = (status) =>
    status?.toLowerCase().replace(/\s+/g, "-") || "pending";

  const stats = useMemo(() => {
    return {
      total: appointments.length,
      pending: appointments.filter((a) =>
        ["Pending", "Confirmed"].includes(a.status)
      ).length,
      active: appointments.filter((a) =>
        ["Checked-In", "In Progress"].includes(a.status)
      ).length,
      completed: appointments.filter((a) => a.status === "Completed").length,
    };
  }, [appointments]);

  return (
    <DashboardLayout>
      <PageHeader
        eyebrow="APPOINTMENT SCHEDULING"
        title="Appointments"
        subtitle="Manage patient bookings, check-ins, and consultation statuses."
        actions={
          <>
            <button
              type="button"
              className="refresh-button"
              onClick={loadAppointments}
              disabled={loading}
            >
              <RefreshCw size={15} className={loading ? "spin" : ""} />
              Refresh
            </button>

            {canBook && (
              <Link to="/appointments/book" className="btn btn-primary">
                <CalendarPlus size={16} />
                Book Appointment
              </Link>
            )}
          </>
        }
      />

      <section className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue">
            <CalendarDays size={20} />
          </div>
          <div className="stat-title">Total Appointments</div>
          <h2>{loading ? "..." : stats.total}</h2>
          <div className="stat-description">All recorded visits</div>
        </div>

        <div className="stat-card">
          <div className="stat-icon orange">
            <Clock size={20} />
          </div>
          <div className="stat-title">Pending / Confirmed</div>
          <h2>{loading ? "..." : stats.pending}</h2>
          <div className="stat-description">Awaiting check-in</div>
        </div>

        <div className="stat-card">
          <div className="stat-icon navy">
            <Activity size={20} />
          </div>
          <div className="stat-title">Checked-In / Active</div>
          <h2>{loading ? "..." : stats.active}</h2>
          <div className="stat-description">Currently in clinic</div>
        </div>

        <div className="stat-card">
          <div className="stat-icon green">
            <CheckCircle2 size={20} />
          </div>
          <div className="stat-title">Completed</div>
          <h2>{loading ? "..." : stats.completed}</h2>
          <div className="stat-description">Finished consultations</div>
        </div>
      </section>

      <div className="filter-bar">
        <div className="filter-input-wrap">
          <Search size={16} />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by patient name, ID, doctor, or reason..."
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          style={{ width: "auto" }}
          aria-label="Filter by date"
        />

        {(search || statusFilter || dateFilter) && (
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => {
              setSearch("");
              setStatusFilter("");
              setDateFilter("");
            }}
          >
            Reset
          </button>
        )}
      </div>

      <section className="table-card">
        <div className="table-container">
          {loading ? (
            <p className="table-empty">Loading appointments...</p>
          ) : filteredAppointments.length === 0 ? (
            <p className="table-empty">No appointments found.</p>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Doctor</th>
                  <th>Date & Time</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredAppointments.map((item) => (
                  <tr key={item._id}>
                    <td>
                      <strong>{item.patient?.fullName || "Unknown"}</strong>
                      <small>{item.patient?.patientId || "—"}</small>
                    </td>

                    <td>
                      <strong>{item.doctor?.name || "Unknown"}</strong>
                      <small>{item.doctor?.specialization || "—"}</small>
                    </td>

                    <td>
                      <strong>{formatDate(item.appointmentDate)}</strong>
                      <small>
                        {item.startTime} – {item.endTime}
                      </small>
                    </td>

                    <td style={{ maxWidth: "240px" }}>{item.reason}</td>

                    <td>
                      {canUpdateStatus ? (
                        <select
                          value={item.status}
                          disabled={updatingId === item._id}
                          onChange={(e) =>
                            handleStatusChange(item._id, e.target.value)
                          }
                          style={{
                            padding: "6px 10px",
                            borderRadius: "8px",
                            border: "1px solid var(--border-strong)",
                            fontSize: "12px",
                            background: "var(--surface)",
                          }}
                        >
                          {STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span
                          className={`status-badge ${formatStatusClass(
                            item.status
                          )}`}
                        >
                          {item.status}
                        </span>
                      )}
                    </td>

                    <td>
                      <Link
                        to={`/appointments/${item._id}`}
                        className="table-link"
                      >
                        Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </DashboardLayout>
  );
}
