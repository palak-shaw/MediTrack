import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, CalendarClock } from "lucide-react";
import { toast } from "sonner";

import DashboardLayout from "../../components/layout/DashboardLayout";
import PageHeader from "../../components/layout/PageHeader";
import patientService from "../../services/patientService";
import { getAllDoctors } from "../../services/doctorService";
import { getDoctorAvailability } from "../../services/availabilityService";
import { createAppointment } from "../../services/appointmentService";

const DAY_ORDER = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export default function AppointmentBooking() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [doctorSchedule, setDoctorSchedule] = useState([]);
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [loadingSchedule, setLoadingSchedule] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    patient: searchParams.get("patientId") || "",
    doctor: searchParams.get("doctorId") || "",
    appointmentDate: new Date().toISOString().slice(0, 10),
    startTime: "09:00",
    endTime: "09:30",
    reason: "",
  });

  useEffect(() => {
    const loadOptions = async () => {
      try {
        setLoadingOptions(true);
        const [patientsRes, doctorsRes] = await Promise.all([
          patientService.getAll({ limit: 100 }),
          getAllDoctors({ status: "Active" }),
        ]);

        setPatients(patientsRes.patients || []);
        setDoctors(doctorsRes.data || []);
      } catch {
        toast.error("Unable to load patients or doctors.");
      } finally {
        setLoadingOptions(false);
      }
    };

    loadOptions();
  }, []);

  useEffect(() => {
    const loadSchedule = async () => {
      if (!form.doctor) {
        setDoctorSchedule([]);
        return;
      }

      try {
        setLoadingSchedule(true);
        const res = await getDoctorAvailability(form.doctor);
        const sorted = [...(res.data || [])].sort(
          (a, b) =>
            DAY_ORDER.indexOf(a.dayOfWeek) - DAY_ORDER.indexOf(b.dayOfWeek)
        );
        setDoctorSchedule(sorted);
      } catch {
        setDoctorSchedule([]);
      } finally {
        setLoadingSchedule(false);
      }
    };

    loadSchedule();
  }, [form.doctor]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !form.patient ||
      !form.doctor ||
      !form.appointmentDate ||
      !form.startTime ||
      !form.endTime ||
      !form.reason.trim()
    ) {
      toast.error("Please fill in all required appointment fields.");
      return;
    }

    if (form.endTime <= form.startTime) {
      toast.error("End time must be after start time.");
      return;
    }

    try {
      setSubmitting(true);
      const result = await createAppointment({
        ...form,
        reason: form.reason.trim(),
      });

      toast.success("Appointment booked successfully!");
      const createdId = result.data?._id;
      navigate(createdId ? `/appointments/${createdId}` : "/appointments");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to book appointment."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <PageHeader
        eyebrow="APPOINTMENT SCHEDULING"
        title="Book Appointment"
        subtitle="Schedule a consultation between a registered patient and an active doctor."
        actions={
          <Link to="/appointments" className="btn btn-outline">
            <ArrowLeft size={16} />
            Back to Appointments
          </Link>
        }
      />

      <div className="split-grid-wide">
        <form className="form-card" onSubmit={handleSubmit}>
          <section className="form-section">
            <h2>Appointment Details</h2>

            <div className="form-grid">
              <div className="form-field full-width">
                <label htmlFor="appt-patient">Patient *</label>
                <select
                  id="appt-patient"
                  name="patient"
                  value={form.patient}
                  onChange={handleChange}
                  disabled={loadingOptions}
                  required
                >
                  <option value="">
                    {loadingOptions ? "Loading patients..." : "Select patient"}
                  </option>
                  {patients.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.fullName} ({p.patientId}) — {p.phone}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field full-width">
                <label htmlFor="appt-doctor">Doctor *</label>
                <select
                  id="appt-doctor"
                  name="doctor"
                  value={form.doctor}
                  onChange={handleChange}
                  disabled={loadingOptions}
                  required
                >
                  <option value="">
                    {loadingOptions ? "Loading doctors..." : "Select active doctor"}
                  </option>
                  {doctors.map((d) => (
                    <option key={d._id} value={d._id}>
                      {d.name} — {d.specialization}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="appt-date">Appointment Date *</label>
                <input
                  id="appt-date"
                  type="date"
                  name="appointmentDate"
                  value={form.appointmentDate}
                  min={new Date().toISOString().slice(0, 10)}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="appt-start">Start Time *</label>
                <input
                  id="appt-start"
                  type="time"
                  name="startTime"
                  value={form.startTime}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="appt-end">End Time *</label>
                <input
                  id="appt-end"
                  type="time"
                  name="endTime"
                  value={form.endTime}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-field full-width">
                <label htmlFor="appt-reason">Reason for Visit *</label>
                <textarea
                  id="appt-reason"
                  name="reason"
                  rows={3}
                  maxLength={500}
                  value={form.reason}
                  onChange={handleChange}
                  placeholder="Describe symptoms or consultation purpose..."
                  required
                />
              </div>
            </div>
          </section>

          <div className="form-actions">
            <Link to="/appointments" className="btn btn-outline">
              Cancel
            </Link>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting || loadingOptions}
            >
              {submitting ? "Booking..." : "Book Appointment"}
            </button>
          </div>
        </form>

        <aside className="detail-card">
          <div className="card-heading" style={{ marginBottom: "18px" }}>
            <div>
              <h3>Doctor Weekly Availability</h3>
              <p>Reference schedule for the selected doctor</p>
            </div>
            <CalendarClock size={18} color="var(--primary-light)" />
          </div>

          {!form.doctor ? (
            <p style={{ fontSize: "13px", color: "var(--text-secondary)" }}>
              Select a doctor to view their configured weekly hours and slot
              durations.
            </p>
          ) : loadingSchedule ? (
            <p style={{ fontSize: "13px", color: "var(--text-secondary)" }}>
              Loading schedule...
            </p>
          ) : doctorSchedule.length === 0 ? (
            <p style={{ fontSize: "13px", color: "var(--text-secondary)" }}>
              No weekly availability configured for this doctor yet.
            </p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {doctorSchedule.map((slot) => (
                <div className="schedule-day-card" key={slot._id}>
                  <div className="schedule-day-header">
                    <strong>{slot.dayOfWeek}</strong>
                    <span
                      className={`status-badge ${
                        slot.isAvailable ? "active" : "inactive"
                      }`}
                    >
                      {slot.isAvailable ? "Available" : "Off"}
                    </span>
                  </div>

                  {slot.isAvailable && (
                    <div style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
                      {slot.startTime} – {slot.endTime} · {slot.slotDuration} min slots
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>
    </DashboardLayout>
  );
}
