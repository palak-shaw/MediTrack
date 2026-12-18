import { useEffect, useRef, useState } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";
import { Link, useNavigate } from "react-router-dom";
import { QrCode, Search, ArrowLeft } from "lucide-react";

import DashboardLayout from "../../components/layout/DashboardLayout";
import PageHeader from "../../components/layout/PageHeader";
import patientService from "../../services/patientService";
import "../../styles/patients.css";

function PatientQRScanner() {
  const navigate = useNavigate();

  const scannerRef = useRef(null);
  const processingRef = useRef(false);

  const [patient, setPatient] = useState(null);
  const [manualId, setManualId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [scannerReady, setScannerReady] = useState(false);

  const lookupByCode = async (code) => {
    setLoading(true);
    setError("");

    try {
      const result = await patientService.lookupQR(code.trim().toUpperCase());
      const patientData = result.patient || result.data?.patient || result.data;

      if (!patientData?._id) {
        throw new Error("Patient record not found.");
      }

      setPatient(patientData);

      if (scannerRef.current) {
        await scannerRef.current.clear().catch(() => {});
      }
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || "Unable to find patient."
      );
      processingRef.current = false;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const scanner = new Html5QrcodeScanner(
      "patient-qr-reader",
      {
        fps: 10,
        qrbox: { width: 240, height: 240 },
        aspectRatio: 1,
      },
      false
    );

    scannerRef.current = scanner;

    scanner.render(
      async (decodedText) => {
        if (processingRef.current) return;
        processingRef.current = true;
        await lookupByCode(decodedText);
      },
      () => {
        // Ignore normal frame scan errors.
      }
    );

    setScannerReady(true);

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(() => {});
        scannerRef.current = null;
      }
    };
  }, []);

  const handleManualLookup = async (e) => {
    e.preventDefault();
    if (!manualId.trim()) return;
    await lookupByCode(manualId);
  };

  const resetScanner = () => {
    setPatient(null);
    setError("");
    setManualId("");
    processingRef.current = false;
    window.location.reload();
  };

  return (
    <DashboardLayout>
      <PageHeader
        eyebrow="PATIENT VERIFICATION"
        title="QR Patient Lookup"
        subtitle="Scan a patient QR code or enter their MediTrack ID to view their record."
        actions={
          <Link to="/patients" className="btn btn-outline">
            <ArrowLeft size={16} />
            Back to Patients
          </Link>
        }
      />

      <div className="two-col-grid">
        <div className="detail-card">
          <h2>QR Scanner & Manual Lookup</h2>

          <form
            onSubmit={handleManualLookup}
            style={{ display: "flex", gap: "10px", marginBottom: "20px" }}
          >
            <div className="filter-input-wrap" style={{ flex: 1 }}>
              <Search size={16} />
              <input
                type="text"
                value={manualId}
                onChange={(e) => setManualId(e.target.value)}
                placeholder="Enter Patient ID (e.g. MED-2026-0001)"
                style={{
                  width: "100%",
                  padding: "10px 14px 10px 38px",
                  border: "1px solid var(--border-strong)",
                  borderRadius: "var(--radius-sm)",
                  fontSize: "13px",
                }}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading || !manualId.trim()}
            >
              Lookup
            </button>
          </form>

          {!patient && (
            <>
              <div id="patient-qr-reader" />

              {scannerReady && (
                <p
                  style={{
                    marginTop: "14px",
                    fontSize: "12px",
                    color: "var(--text-secondary)",
                    textAlign: "center",
                  }}
                >
                  Allow camera access and position the QR code inside the frame.
                </p>
              )}
            </>
          )}

          {loading && (
            <p
              style={{
                marginTop: "14px",
                fontSize: "13px",
                color: "var(--primary-light)",
              }}
            >
              Searching patient record...
            </p>
          )}

          {error && <div className="qr-error">{error}</div>}
        </div>

        <div className="detail-card">
          <h2>Patient Information</h2>

          {patient ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
              <div className="detail-grid">
                <div className="detail-item">
                  <span>Patient Name</span>
                  <strong>{patient.fullName}</strong>
                </div>

                <div className="detail-item">
                  <span>Patient ID</span>
                  <strong style={{ color: "var(--primary-light)" }}>
                    {patient.patientId}
                  </strong>
                </div>

                <div className="detail-item">
                  <span>Phone</span>
                  <strong>{patient.phone}</strong>
                </div>

                <div className="detail-item">
                  <span>Gender</span>
                  <strong>{patient.gender}</strong>
                </div>

                <div className="detail-item">
                  <span>Blood Group</span>
                  <strong>{patient.bloodGroup || "Unknown"}</strong>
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
              </div>

              <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
                <button
                  type="button"
                  onClick={() => navigate(`/patients/${patient._id}`)}
                  className="btn btn-primary"
                >
                  View Full Details
                </button>

                <button
                  type="button"
                  onClick={resetScanner}
                  className="btn btn-outline"
                >
                  Scan Another Patient
                </button>
              </div>
            </div>
          ) : (
            <div className="qr-empty-state">
              <QrCode size={42} strokeWidth={1.5} />
              <p style={{ fontSize: "13px" }}>
                Patient details will appear here after scanning or searching.
              </p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

export default PatientQRScanner;
