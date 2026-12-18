import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search,
  Stethoscope,
  UserCheck,
  UserX,
  Plus,
} from "lucide-react";
import { toast } from "sonner";

import DashboardLayout from "../../components/layout/DashboardLayout";
import PageHeader from "../../components/layout/PageHeader";
import { useAuth } from "../../context/AuthContext";
import {
  getAllDoctors,
  updateDoctorStatus,
} from "../../services/doctorService";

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

function DoctorList() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.role === "Admin";

  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirmId, setConfirmId] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchDoctors = async (filters = {}) => {
    try {
      setLoading(true);
      setError("");

      const params = {};
      if (filters.search?.trim()) params.search = filters.search.trim();
      if (filters.specialization) params.specialization = filters.specialization;
      if (filters.status) params.status = filters.status;

      const result = await getAllDoctors(params);
      setDoctors(result.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load doctors.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors({ search: "", specialization, status: statusFilter });
  }, [specialization, statusFilter]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchDoctors({ search, specialization, status: statusFilter });
  };

  const handleReset = () => {
    setSearch("");
    setSpecialization("");
    setStatusFilter("");
    fetchDoctors({});
  };

  const handleStatusChange = async (doctor) => {
    const newStatus = doctor.status === "Active" ? "Inactive" : "Active";

    try {
      setUpdatingId(doctor._id);
      await updateDoctorStatus(doctor._id, newStatus);
      toast.success(`Doctor marked as ${newStatus}.`);
      setConfirmId(null);
      await fetchDoctors({ search, specialization, status: statusFilter });
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Unable to update doctor status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const activeCount = doctors.filter((d) => d.status === "Active").length;
  const inactiveCount = doctors.filter((d) => d.status === "Inactive").length;

  return (
    <DashboardLayout>
      <PageHeader
        eyebrow="DOCTOR MANAGEMENT"
        title="Doctors Directory"
        subtitle="View and manage registered hospital doctors."
        actions={
          isAdmin && (
            <button
              type="button"
              onClick={() => navigate("/doctors/register")}
              className="btn btn-primary"
            >
              <Plus size={16} />
              Add New Doctor
            </button>
          )
        }
      />

      <section className="stats-grid cols-3">
        <div className="stat-card">
          <div className="stat-icon blue">
            <Stethoscope size={20} />
          </div>
          <div className="stat-title">Total Doctors</div>
          <h2>{loading ? "..." : doctors.length}</h2>
          <div className="stat-description">Matching current filter</div>
        </div>

        <div className="stat-card">
          <div className="stat-icon green">
            <UserCheck size={20} />
          </div>
          <div className="stat-title">Active Doctors</div>
          <h2>{loading ? "..." : activeCount}</h2>
          <div className="stat-description">Available for consultations</div>
        </div>

        <div className="stat-card">
          <div className="stat-icon red">
            <UserX size={20} />
          </div>
          <div className="stat-title">Inactive Doctors</div>
          <h2>{loading ? "..." : inactiveCount}</h2>
          <div className="stat-description">Currently deactivated</div>
        </div>
      </section>

      <form className="filter-bar" onSubmit={handleSearch}>
        <div className="filter-input-wrap">
          <Search size={16} />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by doctor name, ID or email..."
          />
        </div>

        <select
          value={specialization}
          onChange={(e) => setSpecialization(e.target.value)}
        >
          <option value="">All Specializations</option>
          {SPECIALIZATIONS.map((spec) => (
            <option key={spec} value={spec}>
              {spec}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>

        <button type="submit" className="btn btn-primary">
          Search
        </button>

        {(search || specialization || statusFilter) && (
          <button
            type="button"
            onClick={handleReset}
            className="btn btn-outline"
          >
            Reset
          </button>
        )}
      </form>

      {error && (
        <div className="dashboard-error">
          <span>{error}</span>
          <button
            type="button"
            onClick={() =>
              fetchDoctors({ search, specialization, status: statusFilter })
            }
          >
            Retry
          </button>
        </div>
      )}

      <section className="table-card">
        <div className="table-container">
          {loading ? (
            <p className="table-empty">Loading doctors...</p>
          ) : doctors.length === 0 ? (
            <p className="table-empty">
              No doctors found matching your criteria.
            </p>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Doctor</th>
                  <th>Doctor ID</th>
                  <th>Specialization</th>
                  <th>Experience</th>
                  <th>Fee</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {doctors.map((doctor) => (
                  <tr key={doctor._id}>
                    <td>
                      <strong>{doctor.name}</strong>
                      <small>{doctor.email || "No email"}</small>
                    </td>

                    <td>
                      <strong>{doctor.doctorId || doctor._id}</strong>
                    </td>

                    <td>{doctor.specialization}</td>

                    <td>{doctor.experience || 0} years</td>

                    <td>₹{doctor.consultationFee || 0}</td>

                    <td>
                      <span
                        className={`status-badge ${doctor.status?.toLowerCase()}`}
                      >
                        {doctor.status}
                      </span>
                    </td>

                    <td>
                      <div className="table-actions">
                        <Link
                          to={`/doctors/${doctor._id}`}
                          className="table-link"
                        >
                          View
                        </Link>

                        {isAdmin &&
                          (confirmId === doctor._id ? (
                            <span className="inline-confirm">
                              <button
                                type="button"
                                className="btn btn-sm btn-danger-outline"
                                disabled={updatingId === doctor._id}
                                onClick={() => handleStatusChange(doctor)}
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                className="btn btn-sm btn-outline"
                                onClick={() => setConfirmId(null)}
                              >
                                Cancel
                              </button>
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmId(doctor._id)}
                              className="btn btn-sm btn-outline"
                            >
                              {doctor.status === "Active"
                                ? "Deactivate"
                                : "Activate"}
                            </button>
                          ))}
                      </div>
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

export default DoctorList;
