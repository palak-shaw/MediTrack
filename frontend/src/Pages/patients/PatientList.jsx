import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search, UserPlus, QrCode, ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";

import DashboardLayout from "../../components/layout/DashboardLayout";
import PageHeader from "../../components/layout/PageHeader";
import { useAuth } from "../../context/AuthContext";
import patientService from "../../services/patientService";
import "../../styles/patients.css";

export default function PatientList() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);

  const canRegister = ["Admin", "Receptionist"].includes(user?.role);
  const canScanQR = ["Admin", "Receptionist", "Doctor"].includes(user?.role);

  useEffect(() => {
    const urlSearch = searchParams.get("search") || "";
    setSearch(urlSearch);
    setPage(1);
  }, [searchParams]);

  const loadPatients = useCallback(async () => {
    try {
      setLoading(true);
      const result = await patientService.getAll({
        page,
        limit: 10,
        search: search.trim(),
        status,
      });

      setPatients(result.patients || []);
      if (result.pagination) {
        setPagination(result.pagination);
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to load patients."
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    loadPatients();
  }, [loadPatients]);

  const handleSearchChange = (value) => {
    setSearch(value);
    setPage(1);
    if (value.trim()) {
      setSearchParams({ search: value.trim() }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  return (
    <DashboardLayout>
      <PageHeader
        eyebrow="PATIENT MANAGEMENT"
        title="Patient Records"
        subtitle="Search, view, and manage registered patients."
        actions={
          <>
            {canScanQR && (
              <Link to="/patients/scan" className="btn btn-outline">
                <QrCode size={16} />
                QR Lookup
              </Link>
            )}

            {canRegister && (
              <Link to="/patients/register" className="btn btn-primary">
                <UserPlus size={16} />
                Register Patient
              </Link>
            )}
          </>
        }
      />

      <div className="filter-bar">
        <div className="filter-input-wrap">
          <Search size={16} />
          <input
            type="search"
            placeholder="Search by name, patient ID or phone..."
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
          />
        </div>

        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Statuses</option>
          <option value="Approved">Approved</option>
          <option value="Pending">Pending</option>
          <option value="Inactive">Inactive</option>
        </select>

        {(search || status) && (
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => {
              setStatus("");
              handleSearchChange("");
            }}
          >
            Reset
          </button>
        )}
      </div>

      <section className="table-card">
        <div className="table-container">
          {loading ? (
            <p className="table-empty">Loading patients...</p>
          ) : patients.length === 0 ? (
            <p className="table-empty">No patients found.</p>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Patient ID</th>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>Blood Group</th>
                  <th>Status</th>
                  <th>Registered On</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {patients.map((patient) => (
                  <tr key={patient._id}>
                    <td>
                      <strong>{patient.patientId}</strong>
                    </td>
                    <td>
                      <strong>{patient.fullName}</strong>
                      <small>{patient.email || patient.gender}</small>
                    </td>
                    <td>{patient.phone}</td>
                    <td>{patient.bloodGroup}</td>
                    <td>
                      <span
                        className={`status-badge ${patient.status?.toLowerCase()}`}
                      >
                        {patient.status}
                      </span>
                    </td>
                    <td>
                      {new Date(patient.createdAt).toLocaleDateString("en-IN")}
                    </td>
                    <td>
                      <Link
                        to={`/patients/${patient._id}`}
                        className="table-link"
                      >
                        View Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {!loading && pagination.totalPages > 1 && (
          <div className="pagination-bar">
            <span>
              Showing page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
            </span>

            <div className="pagination-controls">
              <button
                type="button"
                className="btn btn-outline btn-sm"
                disabled={pagination.page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft size={15} />
                Prev
              </button>

              <button
                type="button"
                className="btn btn-outline btn-sm"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() =>
                  setPage((p) => Math.min(pagination.totalPages, p + 1))
                }
              >
                Next
                <ChevronRight size={15} />
              </button>
            </div>
          </div>
        )}
      </section>
    </DashboardLayout>
  );
}
