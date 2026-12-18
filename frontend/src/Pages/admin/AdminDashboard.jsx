import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  Stethoscope,
  CalendarDays,
  CalendarCheck2,
  Clock,
  RefreshCw,
  ArrowRight,
  UserPlus,
  QrCode,
  CalendarClock,
} from "lucide-react";
import { toast } from "sonner";

import DashboardLayout from "../../components/layout/DashboardLayout";
import PageHeader from "../../components/layout/PageHeader";
import AppointmentChart from "../../components/charts/AppointmentChart";

import {
  getDashboardStats,
  getAppointmentOverview,
} from "../../services/dashboardService";

const initialStats = {
  totalPatients: 0,
  totalDoctors: 0,
  todayAppointments: 0,
  totalAppointments: 0,
  recentAppointments: [],
};

function AdminDashboard() {
  const [stats, setStats] = useState(initialStats);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const [statsData, appointmentData] = await Promise.all([
        getDashboardStats(),
        getAppointmentOverview(),
      ]);

      setStats(statsData || initialStats);
      setAppointments(appointmentData || []);
    } catch (err) {
      console.error("Dashboard API Error:", err);
      setError(
        "Unable to load dashboard data. Please check your backend connection."
      );
      toast.error("Dashboard data could not be loaded.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const statCards = [
    {
      title: "Total Patients",
      value: stats.totalPatients,
      description: "Approved patient registrations",
      icon: Users,
      color: "blue",
    },
    {
      title: "Total Doctors",
      value: stats.totalDoctors,
      description: "Active doctors on staff",
      icon: Stethoscope,
      color: "green",
    },
    {
      title: "Today's Appointments",
      value: stats.todayAppointments,
      description: "Scheduled for today",
      icon: CalendarDays,
      color: "orange",
    },
    {
      title: "Total Appointments",
      value: stats.totalAppointments,
      description: "All recorded appointments",
      icon: CalendarCheck2,
      color: "navy",
    },
  ];

  const quickActions = [
    {
      label: "Register New Patient",
      to: "/patients/register",
      icon: UserPlus,
    },
    {
      label: "Book Appointment",
      to: "/appointments/book",
      icon: CalendarDays,
    },
    {
      label: "Register Doctor",
      to: "/doctors/register",
      icon: Stethoscope,
    },
    {
      label: "Manage Doctor Availability",
      to: "/availability",
      icon: CalendarClock,
    },
    {
      label: "QR Patient Lookup",
      to: "/patients/scan",
      icon: QrCode,
    },
  ];

  const formatDate = (date, startTime) => {
    if (!date) return "—";
    const dateLabel = new Date(date).toLocaleDateString("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
    return startTime ? `${dateLabel} · ${startTime}` : dateLabel;
  };

  const formatStatus = (status) => {
    return status?.toLowerCase().replace(/\s+/g, "-") || "pending";
  };

  return (
    <DashboardLayout>
      <PageHeader
        eyebrow="PATEL HOSPITAL · JALANDHAR"
        title="Hospital Overview"
        subtitle="Monitor patients, doctors, and appointment operations across Patel Hospital."
        actions={
          <>
            <div className="date-display">
              <Clock size={16} />
              {new Date().toLocaleDateString("en-IN", {
                timeZone: "Asia/Kolkata",
                day: "2-digit",
                month: "long",
                year: "numeric",
              })}
            </div>

            <button
              className="refresh-button"
              onClick={fetchDashboard}
              disabled={loading}
              type="button"
            >
              <RefreshCw size={15} className={loading ? "spin" : ""} />
              Refresh
            </button>
          </>
        }
      />

      <section className="hospital-hero-banner">
        <div className="hero-banner-copy">
          <div className="hero-banner-tag">
            Super Speciality Hospital · Estd. 1974
          </div>
          <h2>MediTrack Clinical Command Center</h2>
          <p>
            Coordinating patient care, specialist availability, QR check-ins,
            and daily appointments with 50+ years of trusted care in Punjab.
          </p>
        </div>

        <div className="hero-banner-motto">
          <strong>“Jo Aave So Raaji Jaave”</strong>
          <span>Civil Lines, Jalandhar</span>
        </div>
      </section>

      {error && (
        <div className="dashboard-error">
          <span>{error}</span>
          <button onClick={fetchDashboard} type="button">
            Retry
          </button>
        </div>
      )}

      <section className="stats-grid">
        {statCards.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="stat-card" key={stat.title}>
              <div className={`stat-icon ${stat.color}`}>
                <Icon size={20} />
              </div>

              <div className="stat-title">{stat.title}</div>

              <h2>{loading ? "..." : stat.value}</h2>

              <div className="stat-description">{stat.description}</div>
            </div>
          );
        })}
      </section>

      <section className="split-grid-wide">
        <div className="content-card">
          <div className="card-heading">
            <div>
              <h3>Appointment Overview</h3>
              <p>Monthly appointments over the last six months</p>
            </div>
          </div>

          {loading ? (
            <div className="chart-empty">Loading appointment data...</div>
          ) : (
            <AppointmentChart data={appointments} />
          )}
        </div>

        <div className="content-card">
          <div className="card-heading">
            <div>
              <h3>Quick Actions</h3>
              <p>Direct access to hospital workflows</p>
            </div>
          </div>

          <div className="quick-action-list">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <Link
                  key={action.to}
                  to={action.to}
                  className="quick-action-item"
                >
                  <span className="quick-action-left">
                    <span className="quick-action-icon">
                      <Icon size={16} />
                    </span>
                    <span>{action.label}</span>
                  </span>
                  <ArrowRight size={15} color="var(--text-secondary)" />
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="content-card">
        <div className="card-heading">
          <div>
            <h3>Recent Appointments</h3>
            <p>Latest appointments recorded in MediTrack</p>
          </div>

          <Link to="/appointments" className="view-all">
            View all <ArrowRight size={14} />
          </Link>
        </div>

        <div className="table-container">
          <table className="appointments-table">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Specialization</th>
                <th>Date & Time</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="table-empty">
                    Loading appointments...
                  </td>
                </tr>
              ) : stats.recentAppointments.length === 0 ? (
                <tr>
                  <td colSpan="6" className="table-empty">
                    No appointment records found.
                  </td>
                </tr>
              ) : (
                stats.recentAppointments.map((item) => (
                  <tr key={item._id}>
                    <td>
                      <strong>{item.patient?.fullName || "Unknown"}</strong>
                      <small>{item.patient?.patientId || "—"}</small>
                    </td>

                    <td>{item.doctor?.name || "Unknown"}</td>

                    <td>{item.doctor?.specialization || "—"}</td>

                    <td>{formatDate(item.appointmentDate, item.startTime)}</td>

                    <td>
                      <span
                        className={`status-badge ${formatStatus(item.status)}`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td>
                      <Link
                        to={`/appointments/${item._id}`}
                        className="table-link"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </DashboardLayout>
  );
}

export default AdminDashboard;
