import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";

import DashboardLayout from "../../components/layout/DashboardLayout";
import PageHeader from "../../components/layout/PageHeader";
import patientService from "../../services/patientService";
import "../../styles/patients.css";

export default function MyPatientProfile() {
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const result = await patientService.getMyProfile();
        setPatient(result.patient);
      } catch (error) {
        toast.error(
          error.response?.data?.message ||
            "Unable to load your patient profile."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="content-card">
          <p className="table-empty">Loading your profile...</p>
        </div>
      </DashboardLayout>
    );
  }

  if (!patient) {
    return (
      <DashboardLayout>
        <PageHeader
          eyebrow="MY ACCOUNT"
          title="My Patient Profile"
          subtitle="Your linked MediTrack registration."
        />
        <div className="detail-card">
          <h2>Patient Profile Not Found</h2>
          <p style={{ color: "var(--text-secondary)", fontSize: "13px", marginBottom: "18px" }}>
            Your account is not linked to a patient registration yet. Please
            contact hospital reception.
          </p>
          <Link to="/patient" className="btn btn-outline">
            <ArrowLeft size={16} />
            Back to Dashboard
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <PageHeader
        eyebrow="MY ACCOUNT"
        title="My Patient Profile"
        subtitle="View your registered hospital information."
        actions={
          <Link to="/patient" className="btn btn-outline">
            <ArrowLeft size={16} />
            Back to Dashboard
          </Link>
        }
      />

      <section className="detail-card">
        <h2>Personal Information</h2>

        <div className="detail-grid">
          <div className="detail-item">
            <span>Patient ID</span>
            <strong>{patient.patientId}</strong>
          </div>

          <div className="detail-item">
            <span>Full Name</span>
            <strong>{patient.fullName}</strong>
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
            <span>Status</span>
            <div>
              <span className={`status-badge ${patient.status?.toLowerCase()}`}>
                {patient.status}
              </span>
            </div>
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
    </DashboardLayout>
  );
}
