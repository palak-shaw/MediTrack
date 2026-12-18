import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  Stethoscope,
  CalendarDays,
  CalendarClock,
  ArrowRight,
  UserCircle,
} from "lucide-react";

import DashboardLayout from "../../components/layout/DashboardLayout";
import PageHeader from "../../components/layout/PageHeader";
import { useAuth } from "../../context/AuthContext";
import patientService from "../../services/patientService";
import { getAllDoctors } from "../../services/doctorService";
import { getAllAppointments } from "../../services/appointmentService";
import { getAllAvailability } from "../../services/availabilityService";
import "../../styles/role-dashboard.css";

const roleConfig = {
  Doctor: {
    title: "Doctor Dashboard",
    subtitle: "Manage your appointments, patients, and weekly availability.",
    modules: [
      {
        title: "Appointments",
        description: "View bookings and update consultation status",
        to: "/appointments",
      },
      {
        title: "Patients Directory",
        description: "Search and review patient profiles",
        to: "/patients",
      },
      {
        title: "QR Patient Lookup",
        description: "Scan or enter a patient QR code",
        to: "/patients/scan",
      },
      {
        title: "Doctor Availability",
        description: "Check weekly consultation schedules",
        to: "/availability",
      },
      {
        title: "Doctors Directory",
        description: "Browse hospital specialists",
        to: "/doctors",
      },
    ],
  },

  Receptionist: {
    title: "Receptionist Dashboard",
    subtitle: "Manage patient registrations, QR check-in, and appointment bookings.",
    modules: [
      {
        title: "Register Patient",
        description: "Create a new MediTrack patient record and QR card",
        to: "/patients/register",
      },
      {
        title: "QR Patient Lookup",
        description: "Verify registered patients using QR or Patient ID",
        to: "/patients/scan",
      },
      {
        title: "Book Appointment",
        description: "Schedule patient visits with active doctors",
        to: "/appointments/book",
      },
      {
        title: "Appointments",
        description: "Track check-ins and update visit statuses",
        to: "/appointments",
      },
      {
        title: "Patient Records",
        description: "Search and update patient information",
        to: "/patients",
      },
      {
        title: "Doctor Availability",
        description: "View doctor consulting hours and slots",
        to: "/availability",
      },
    ],
  },

  "Billing Staff": {
    title: "Staff Workspace",
    subtitle: "Access patient, doctor, and appointment records.",
    modules: [
      {
        title: "Patient Records",
        description: "View registered patient profiles",
        to: "/patients",
      },
      {
        title: "Doctors Directory",
        description: "View doctor profiles and consultation fees",
        to: "/doctors",
      },
      {
        title: "Appointments",
        description: "View scheduled and completed visits",
        to: "/appointments",
      },
    ],
  },

  Patient: {
    title: "Patient Portal",
    subtitle: "View your MediTrack registration details.",
    modules: [
      {
        title: "My Patient Profile",
        description: "View your personal and emergency contact details",
        to: "/patient/profile",
      },
    ],
  },
};

export default function RoleDashboard({ role }) {
  const { user } = useAuth();
  const config = roleConfig[role];

  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadSummary = async () => {
      try {
        setLoading(true);

        if (role === "Patient") {
          try {
            const res = await patientService.getMyProfile();
            const p = res.patient;
            setCards([
              {
                title: "Patient ID",
                value: p?.patientId || "Not Linked",
                icon: UserCircle,
                color: "blue",
                description: "MediTrack registration number",
              },
              {
                title: "Profile Status",
                value: p?.status || "Pending",
                icon: Users,
                color: "green",
                description: "Current registration status",
              },
              {
                title: "Blood Group",
                value: p?.bloodGroup || "Unknown",
                icon: CalendarDays,
                color: "orange",
                description: "Recorded blood group",
              },
            ]);
          } catch {
            setCards([
              {
                title: "Patient Profile",
                value: "Not Linked",
                icon: UserCircle,
                color: "orange",
                description: "Contact reception to link your account",
              },
            ]);
          }
          return;
        }

        const [patientsRes, doctorsRes, apptsRes] = await Promise.all([
          patientService.getAll({ limit: 1 }),
          getAllDoctors({ status: "Active" }),
          getAllAppointments(),
        ]);

        const todayKey = new Date().toISOString().slice(0, 10);
        const allAppts = apptsRes.data || [];
        const todayCount = allAppts.filter((a) => {
          const d = a.appointmentDate
            ? new Date(a.appointmentDate).toISOString().slice(0, 10)
            : "";
          return d === todayKey && !["Cancelled", "No-Show"].includes(a.status);
        }).length;

        const baseCards = [
          {
            title: "Registered Patients",
            value: patientsRes.pagination?.total ?? 0,
            icon: Users,
            color: "blue",
            description: "Total patient records",
          },
          {
            title: "Active Doctors",
            value: doctorsRes.count ?? (doctorsRes.data?.length || 0),
            icon: Stethoscope,
            color: "green",
            description: "Doctors on active roster",
          },
          {
            title: "Today's Appointments",
            value: todayCount,
            icon: CalendarDays,
            color: "orange",
            description: "Scheduled for today",
          },
        ];

        if (role === "Doctor") {
          const availRes = await getAllAvailability();
          baseCards.push({
            title: "Availability Slots",
            value: availRes.count ?? (availRes.data?.length || 0),
            icon: CalendarClock,
            color: "navy",
            description: "Configured weekly schedules",
          });
        } else {
          baseCards.push({
            title: "Total Appointments",
            value: allAppts.length,
            icon: CalendarClock,
            color: "navy",
            description: "All recorded appointments",
          });
        }

        setCards(baseCards);
      } catch {
        setCards([]);
      } finally {
        setLoading(false);
      }
    };

    loadSummary();
  }, [role]);

  if (!config) {
    return (
      <DashboardLayout>
        <div className="content-card">
          <p className="table-empty">Dashboard configuration not found.</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <PageHeader
        eyebrow="MEDITRACK · PATEL HOSPITAL"
        title={config.title}
        subtitle={config.subtitle}
      />

      <section className="dashboard-welcome">
        <div>
          <h2>Welcome, {user?.name || "User"}</h2>
          <p>
            Signed in as {role} · Patel Hospital, Civil Lines, Jalandhar.
          </p>
        </div>

        <div className="hero-banner-motto">
          <strong>“Jo Aave So Raaji Jaave”</strong>
          <span>Super Speciality · Estd. 1974</span>
        </div>
      </section>

      {cards.length > 0 && (
        <section
          className={`stats-grid ${cards.length === 3 ? "cols-3" : ""}`}
        >
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <div className="stat-card" key={card.title}>
                <div className={`stat-icon ${card.color}`}>
                  <Icon size={20} />
                </div>
                <div className="stat-title">{card.title}</div>
                <h2>{loading ? "..." : card.value}</h2>
                <div className="stat-description">{card.description}</div>
              </div>
            );
          })}
        </section>
      )}

      <section>
        <h2 style={{ fontSize: "16px", fontWeight: 600, marginBottom: "16px" }}>
          Quick Access
        </h2>

        <div className="module-grid">
          {config.modules.map((mod) => (
            <Link className="module-card" key={mod.title} to={mod.to}>
              <h3>{mod.title}</h3>
              <p>{mod.description}</p>
              <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                Open <ArrowRight size={14} />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </DashboardLayout>
  );
}
