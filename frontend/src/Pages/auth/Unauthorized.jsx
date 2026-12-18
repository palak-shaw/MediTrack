import { Link } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
import patelLogo from "../../assets/logo/patel-hospital-logo.png";

function Unauthorized() {
  return (
    <div className="unauthorized-page">
      <div className="unauthorized-card">
        <img
          src={patelLogo}
          alt="Patel Hospital"
          style={{ height: "46px", width: "auto", marginBottom: "6px" }}
        />

        <ShieldAlert size={48} />

        <h1>Access Restricted</h1>

        <p>
          You do not have permission to view this section of MediTrack.
        </p>

        <Link to="/login" className="btn btn-primary">
          Return to Login
        </Link>
      </div>
    </div>
  );
}

export default Unauthorized;
