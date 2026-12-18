import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Plus, Trash2, RefreshCw } from "lucide-react";
import { toast } from "sonner";

import DashboardLayout from "../../components/layout/DashboardLayout";
import PageHeader from "../../components/layout/PageHeader";
import { useAuth } from "../../context/AuthContext";
import { getAllDoctors } from "../../services/doctorService";
import {
  deleteAvailability,
  getAllAvailability,
  saveAvailability,
} from "../../services/availabilityService";

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const initialForm = {
  doctorId: "",
  dayOfWeek: "Monday",
  isAvailable: true,
  startTime: "09:00",
  endTime: "17:00",
  slotDuration: 30,
  breaks: [],
};

export default function DoctorAvailability() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const isAdmin = user?.role === "Admin";

  const [doctors, setDoctors] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [filterDoctorId, setFilterDoctorId] = useState(
    searchParams.get("doctorId") || ""
  );
  const [form, setForm] = useState({
    ...initialForm,
    doctorId: searchParams.get("doctorId") || "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const loadData = useCallback(async (doctorId = filterDoctorId) => {
    try {
      setLoading(true);
      const [doctorsRes, availRes] = await Promise.all([
        getAllDoctors(),
        getAllAvailability(doctorId ? { doctorId } : {}),
      ]);

      setDoctors(doctorsRes.data || []);

      const sorted = [...(availRes.data || [])].sort((a, b) => {
        const docCompare = (a.doctor?.name || "").localeCompare(
          b.doctor?.name || ""
        );
        if (docCompare !== 0) return docCompare;
        return DAYS.indexOf(a.dayOfWeek) - DAYS.indexOf(b.dayOfWeek);
      });
      setSchedules(sorted);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to load doctor availability."
      );
    } finally {
      setLoading(false);
    }
  }, [filterDoctorId]);

  useEffect(() => {
    loadData(filterDoctorId);
  }, [filterDoctorId, loadData]);

  const handleFilterChange = (value) => {
    setFilterDoctorId(value);
    if (value) {
      setSearchParams({ doctorId: value }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  const handleAddBreak = () => {
    setForm((prev) => ({
      ...prev,
      breaks: [...prev.breaks, { startTime: "13:00", endTime: "14:00" }],
    }));
  };

  const handleBreakChange = (index, field, value) => {
    setForm((prev) => ({
      ...prev,
      breaks: prev.breaks.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      ),
    }));
  };

  const handleRemoveBreak = (index) => {
    setForm((prev) => ({
      ...prev,
      breaks: prev.breaks.filter((_, i) => i !== index),
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (!form.doctorId) {
      toast.error("Please select an active doctor.");
      return;
    }

    try {
      setSaving(true);
      await saveAvailability({
        ...form,
        slotDuration: Number(form.slotDuration || 30),
        breaks: form.isAvailable ? form.breaks : [],
      });
      toast.success("Doctor availability saved.");
      await loadData(filterDoctorId);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to save availability."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEditRow = (item) => {
    setForm({
      doctorId: item.doctor?._id || "",
      dayOfWeek: item.dayOfWeek,
      isAvailable: item.isAvailable,
      startTime: item.startTime || "09:00",
      endTime: item.endTime || "17:00",
      slotDuration: item.slotDuration || 30,
      breaks: item.breaks || [],
    });
  };

  const handleDelete = async (id) => {
    try {
      await deleteAvailability(id);
      toast.success("Availability schedule deleted.");
      setConfirmDeleteId(null);
      await loadData(filterDoctorId);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to delete schedule."
      );
    }
  };

  const activeDoctors = doctors.filter((d) => d.status === "Active");

  return (
    <DashboardLayout>
      <PageHeader
        eyebrow="SCHEDULE MANAGEMENT"
        title="Doctor Availability"
        subtitle="View and configure weekly consultation hours, slot durations, and breaks."
        actions={
          <button
            type="button"
            className="refresh-button"
            onClick={() => loadData(filterDoctorId)}
            disabled={loading}
          >
            <RefreshCw size={15} className={loading ? "spin" : ""} />
            Refresh
          </button>
        }
      />

      <div className="filter-bar">
        <select
          value={filterDoctorId}
          onChange={(e) => handleFilterChange(e.target.value)}
          style={{ minWidth: "260px" }}
        >
          <option value="">All Doctors</option>
          {doctors.map((d) => (
            <option key={d._id} value={d._id}>
              {d.name} ({d.specialization})
            </option>
          ))}
        </select>

        {filterDoctorId && (
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => handleFilterChange("")}
          >
            Show All
          </button>
        )}
      </div>

      <div className={isAdmin ? "split-grid-wide" : ""}>
        <section className="table-card">
          <div className="table-container">
            {loading ? (
              <p className="table-empty">Loading availability schedules...</p>
            ) : schedules.length === 0 ? (
              <p className="table-empty">
                No availability schedules configured yet.
              </p>
            ) : (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Doctor</th>
                    <th>Day</th>
                    <th>Working Hours</th>
                    <th>Slot</th>
                    <th>Status</th>
                    {isAdmin && <th>Actions</th>}
                  </tr>
                </thead>

                <tbody>
                  {schedules.map((item) => (
                    <tr key={item._id}>
                      <td>
                        <strong>{item.doctor?.name || "Unknown"}</strong>
                        <small>{item.doctor?.specialization || "—"}</small>
                      </td>

                      <td>
                        <strong>{item.dayOfWeek}</strong>
                      </td>

                      <td>
                        {item.isAvailable ? (
                          <>
                            <strong>
                              {item.startTime} – {item.endTime}
                            </strong>
                            {item.breaks?.length > 0 && (
                              <small>
                                Breaks:{" "}
                                {item.breaks
                                  .map((b) => `${b.startTime}–${b.endTime}`)
                                  .join(", ")}
                              </small>
                            )}
                          </>
                        ) : (
                          "—"
                        )}
                      </td>

                      <td>
                        {item.isAvailable ? `${item.slotDuration} min` : "—"}
                      </td>

                      <td>
                        <span
                          className={`status-badge ${
                            item.isAvailable ? "active" : "inactive"
                          }`}
                        >
                          {item.isAvailable ? "Available" : "Off"}
                        </span>
                      </td>

                      {isAdmin && (
                        <td>
                          <div className="table-actions">
                            <button
                              type="button"
                              className="btn btn-sm btn-outline"
                              onClick={() => handleEditRow(item)}
                            >
                              Edit
                            </button>

                            {confirmDeleteId === item._id ? (
                              <span className="inline-confirm">
                                <button
                                  type="button"
                                  className="btn btn-sm btn-danger-outline"
                                  onClick={() => handleDelete(item._id)}
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-sm btn-outline"
                                  onClick={() => setConfirmDeleteId(null)}
                                >
                                  Cancel
                                </button>
                              </span>
                            ) : (
                              <button
                                type="button"
                                className="btn btn-sm btn-danger-outline"
                                onClick={() => setConfirmDeleteId(item._id)}
                              >
                                Delete
                              </button>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>

        {isAdmin && (
          <form className="form-card" onSubmit={handleSave}>
            <section className="form-section">
              <h2>Save Weekly Schedule</h2>

              <div className="form-grid" style={{ gridTemplateColumns: "1fr" }}>
                <div className="form-field">
                  <label htmlFor="avail-doc">Active Doctor *</label>
                  <select
                    id="avail-doc"
                    value={form.doctorId}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, doctorId: e.target.value }))
                    }
                    required
                  >
                    <option value="">Select active doctor</option>
                    {activeDoctors.map((d) => (
                      <option key={d._id} value={d._id}>
                        {d.name} — {d.specialization}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field">
                  <label htmlFor="avail-day">Day of Week *</label>
                  <select
                    id="avail-day"
                    value={form.dayOfWeek}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        dayOfWeek: e.target.value,
                      }))
                    }
                  >
                    {DAYS.map((day) => (
                      <option key={day} value={day}>
                        {day}
                      </option>
                    ))}
                  </select>
                </div>

                <label className="checkbox-field">
                  <input
                    type="checkbox"
                    checked={form.isAvailable}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        isAvailable: e.target.checked,
                      }))
                    }
                  />
                  Doctor is available on this day
                </label>

                {form.isAvailable && (
                  <>
                    <div className="form-grid">
                      <div className="form-field">
                        <label htmlFor="avail-start">Start Time *</label>
                        <input
                          id="avail-start"
                          type="time"
                          value={form.startTime}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              startTime: e.target.value,
                            }))
                          }
                          required
                        />
                      </div>

                      <div className="form-field">
                        <label htmlFor="avail-end">End Time *</label>
                        <input
                          id="avail-end"
                          type="time"
                          value={form.endTime}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              endTime: e.target.value,
                            }))
                          }
                          required
                        />
                      </div>
                    </div>

                    <div className="form-field">
                      <label htmlFor="avail-slot">
                        Slot Duration (Minutes, 5–240)
                      </label>
                      <input
                        id="avail-slot"
                        type="number"
                        min={5}
                        max={240}
                        value={form.slotDuration}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            slotDuration: e.target.value,
                          }))
                        }
                      />
                    </div>

                    <div className="form-field">
                      <div className="schedule-day-header">
                        <label>Breaks</label>
                        <button
                          type="button"
                          className="btn btn-sm btn-secondary"
                          onClick={handleAddBreak}
                        >
                          <Plus size={14} />
                          Add Break
                        </button>
                      </div>

                      {form.breaks.map((b, index) => (
                        <div className="break-row" key={index}>
                          <input
                            type="time"
                            value={b.startTime}
                            onChange={(e) =>
                              handleBreakChange(
                                index,
                                "startTime",
                                e.target.value
                              )
                            }
                            aria-label="Break start"
                          />
                          <input
                            type="time"
                            value={b.endTime}
                            onChange={(e) =>
                              handleBreakChange(
                                index,
                                "endTime",
                                e.target.value
                              )
                            }
                            aria-label="Break end"
                          />
                          <button
                            type="button"
                            className="btn btn-sm btn-danger-outline"
                            onClick={() => handleRemoveBreak(index)}
                            aria-label="Remove break"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </section>

            <div className="form-actions">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Schedule"}
              </button>
            </div>
          </form>
        )}
      </div>
    </DashboardLayout>
  );
}
