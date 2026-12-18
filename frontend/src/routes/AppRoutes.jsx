import { Routes, Route } from "react-router-dom";

// Authentication pages
import Login from "../Pages/auth/Login";
import Unauthorized from "../Pages/auth/Unauthorized";

// Route protection
import ProtectedRoute from "./ProtectedRoute";
import DashboardRedirect from "./DashboardRedirect";

// Dashboard pages
import AdminDashboard from "../Pages/admin/AdminDashboard";
import RoleDashboard from "../Pages/dashboard/RoleDashboard";

// Patient pages
import PatientRegistration from "../Pages/patients/PatientRegistration";
import PatientList from "../Pages/patients/PatientList";
import PatientDetails from "../Pages/patients/PatientDetails";
import MyPatientProfile from "../Pages/patients/MyPatientProfile";
import PatientQRScanner from "../Pages/patients/PatientQRScanner";

// Doctor pages
import DoctorRegistration from "../Pages/doctors/DoctorRegistration";
import DoctorList from "../Pages/doctors/DoctorList";
import DoctorDetails from "../Pages/doctors/DoctorDetails";

// Appointment & Availability pages
import AppointmentList from "../Pages/appointments/AppointmentList";
import AppointmentBooking from "../Pages/appointments/AppointmentBooking";
import AppointmentDetails from "../Pages/appointments/AppointmentDetails";
import DoctorAvailability from "../Pages/appointments/DoctorAvailability";

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/unauthorized" element={<Unauthorized />} />

      {/* Admin Only */}
      <Route element={<ProtectedRoute allowedRoles={["Admin"]} />}>
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/doctors/register" element={<DoctorRegistration />} />
      </Route>

      {/* Role Dashboards */}
      <Route element={<ProtectedRoute allowedRoles={["Doctor"]} />}>
        <Route path="/doctor" element={<RoleDashboard role="Doctor" />} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={["Receptionist"]} />}>
        <Route
          path="/receptionist"
          element={<RoleDashboard role="Receptionist" />}
        />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={["Billing Staff"]} />}>
        <Route
          path="/billing"
          element={<RoleDashboard role="Billing Staff" />}
        />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={["Patient"]} />}>
        <Route path="/patient" element={<RoleDashboard role="Patient" />} />
        <Route path="/patient/profile" element={<MyPatientProfile />} />
      </Route>

      {/* Patient Registration & Appointment Booking (Admin, Receptionist) */}
      <Route
        element={
          <ProtectedRoute allowedRoles={["Admin", "Receptionist"]} />
        }
      >
        <Route path="/patients/register" element={<PatientRegistration />} />
        <Route path="/appointments/book" element={<AppointmentBooking />} />
      </Route>

      {/* QR Lookup & Doctor Availability (Admin, Receptionist, Doctor) */}
      <Route
        element={
          <ProtectedRoute allowedRoles={["Admin", "Receptionist", "Doctor"]} />
        }
      >
        <Route path="/patients/scan" element={<PatientQRScanner />} />
        <Route path="/availability" element={<DoctorAvailability />} />
      </Route>

      {/* Shared Read/Detail Access (Admin, Receptionist, Doctor, Billing Staff) */}
      <Route
        element={
          <ProtectedRoute
            allowedRoles={[
              "Admin",
              "Receptionist",
              "Doctor",
              "Billing Staff",
            ]}
          />
        }
      >
        <Route path="/patients" element={<PatientList />} />
        <Route path="/patients/:id" element={<PatientDetails />} />
        <Route path="/doctors" element={<DoctorList />} />
        <Route path="/doctors/:id" element={<DoctorDetails />} />
        <Route path="/appointments" element={<AppointmentList />} />
        <Route path="/appointments/:id" element={<AppointmentDetails />} />
      </Route>

      {/* Default & Fallback */}
      <Route path="/" element={<DashboardRedirect />} />
      <Route path="*" element={<DashboardRedirect />} />
    </Routes>
  );
}
