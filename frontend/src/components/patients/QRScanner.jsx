
import { useEffect, useState } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";
import patientService from "../../services/patientService";

export default function QRScanner({ onPatientFound }) {
  const [error, setError] = useState("");

  useEffect(() => {
    const scanner = new Html5QrcodeScanner(
      "meditrack-qr-reader",
      {
        fps: 10,
        qrbox: { width: 250, height: 250 },
      },
      false
    );

    let handled = false;

    scanner.render(
      async (decodedText) => {
        if (handled) return;
        handled = true;

        try {
          await scanner.clear();

          const result = await patientService.lookupQR(
            decodedText.trim()
          );

          onPatientFound(result.patient);
        } catch (err) {
          handled = false;
          setError(
            err.response?.data?.message || "Unable to find this patient."
          );
        }
      },
      () => {
        // Ignore individual frame decode failures.
      }
    );

    return () => {
      scanner.clear().catch(() => {});
    };
  }, [onPatientFound]);

  return (
    <section className="qr-scanner-section">
      <h2>Scan Patient QR Code</h2>
      <p>Position the patient's MediTrack QR code inside the scanning area.</p>

      <div id="meditrack-qr-reader" />

      {error && <p className="qr-error">{error}</p>}
    </section>
  );
}
