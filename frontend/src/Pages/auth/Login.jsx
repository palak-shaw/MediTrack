import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  MapPin,
} from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "../../context/AuthContext";
import ThemeToggle from "../../components/common/ThemeToggle";
import patelLogo from "../../assets/logo/patel-hospital-logo.png";
import "../../styles/auth.css";

const roleRoutes = {
  Admin: "/admin",
  Doctor: "/doctor",
  Receptionist: "/receptionist",
  "Billing Staff": "/billing",
  Patient: "/patient",
};

function Login() {
  const { user, login, loading } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (loading) {
    return <div className="auth-loading">Loading MediTrack...</div>;
  }

  if (user) {
    const destination = roleRoutes[user.role] || "/unauthorized";
    return <Navigate to={destination} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email.trim() || !password) {
      toast.error("Please enter email and password.");
      return;
    }

    try {
      setSubmitting(true);

      const loggedInUser = await login({
        email: email.trim(),
        password,
      });

      toast.success("Welcome to MediTrack!");
      const destination = roleRoutes[loggedInUser.role] || "/unauthorized";
      navigate(destination, { replace: true });
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to login. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-brand-panel">
        <div className="login-brand-card">
          <img
            src={patelLogo}
            alt="Patel Hospital Super Speciality"
            className="login-hospital-logo"
          />

          <div className="login-meditrack-divider" />

          <div className="login-meditrack-tag">
            <strong>MediTrack</strong>
            <span>Hospital OS</span>
          </div>
        </div>

        <div className="brand-message">
          <span className="brand-eyebrow">
            Super Speciality Care · Estd. 1974
          </span>

          <h2>
            Compassionate Healing.
            <br />
            Precision Coordination.
          </h2>

          <p>
            The unified digital command platform for Patel Hospital, Jalandhar
            — streamlining patient registration, QR verification, specialist
            schedules, and clinical appointments.
          </p>

          <div className="brand-pillars">
            <div className="brand-pillar">
              <strong>50+ Years</strong>
              <span>Healthcare Trust</span>
            </div>
            <div className="brand-pillar">
              <strong>QR Enabled</strong>
              <span>Instant Check-In</span>
            </div>
            <div className="brand-pillar">
              <strong>24×7 Care</strong>
              <span>Unified Scheduling</span>
            </div>
          </div>
        </div>

        <div className="hospital-identity">
          <div className="hospital-identity-left">
            <MapPin size={18} />
            <div>
              <strong>Patel Hospital · Civil Lines</strong>
              <span>Jalandhar, Punjab, India</span>
            </div>
          </div>

          <div className="hospital-motto-pill">“Jo Aave So Raaji Jaave”</div>
        </div>

        <div className="login-footer">
          <span>© {new Date().getFullYear()} Patel Hospital, Jalandhar</span>
        </div>
      </div>

      <div className="login-form-panel">
        <div className="login-theme-corner">
          <ThemeToggle />
        </div>

        <div className="login-form-container">
          <div className="form-welcome">
            <span>Authorized Portal</span>

            <h2>Sign in to MediTrack</h2>

            <p>
              Enter your hospital credentials to access your role workspace.
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="email">Email Address</label>

              <div className="login-input">
                <Mail size={18} />
                <input
                  id="email"
                  type="email"
                  placeholder="name@patelhospital.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="username"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>

              <div className="login-input">
                <LockKeyhole size={18} />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="login-submit"
              disabled={submitting}
            >
              {submitting ? "Signing in..." : "Sign In to Workspace"}
            </button>
          </form>

          <div className="security-note">
            <ShieldCheck size={17} />
            <span>Encrypted hospital session · Authorized staff only</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
