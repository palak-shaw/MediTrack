import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";

import DashboardLayout from "../../components/layout/DashboardLayout";
import PageHeader from "../../components/layout/PageHeader";
import { createDoctor } from "../../services/doctorService";

const initialForm = {
  name: "",
  email: "",
  phone: "",
  specialization: "",
  department: "",
  qualification: "",
  experience: "",
  consultationFee: "",
};

function DoctorRegistration() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState(initialForm);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.specialization) {
      toast.error("Doctor name and specialization are required.");
      return;
    }

    if (formData.experience !== "" && Number(formData.experience) < 0) {
      toast.error("Experience cannot be negative.");
      return;
    }

    if (
      formData.consultationFee !== "" &&
      Number(formData.consultationFee) < 0
    ) {
      toast.error("Consultation fee cannot be negative.");
      return;
    }

    try {
      setLoading(true);

      const payload = {
        ...formData,
        experience: Number(formData.experience || 0),
        consultationFee: Number(formData.consultationFee || 0),
      };

      const result = await createDoctor(payload);

      toast.success(
        `Doctor registered! ID: ${result.data?.doctorId || "Generated"}`
      );
      setFormData(initialForm);
      navigate("/doctors");
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to register doctor.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <PageHeader
        eyebrow="DOCTOR MANAGEMENT"
        title="Register New Doctor"
        subtitle="Add a new doctor profile to the hospital directory."
        actions={
          <Link to="/doctors" className="btn btn-outline">
            <ArrowLeft size={16} />
            Back to Doctors
          </Link>
        }
      />

      <form onSubmit={handleSubmit} className="form-card">
        <section className="form-section">
          <h2>Personal Information</h2>

          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="doc-name">Doctor Name *</label>
              <input
                id="doc-name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Dr. Rahul Sharma"
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="doc-email">Email Address</label>
              <input
                id="doc-email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="doctor@example.com"
              />
            </div>

            <div className="form-field">
              <label htmlFor="doc-phone">Phone Number</label>
              <input
                id="doc-phone"
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="10-digit phone number"
              />
            </div>

            <div className="form-field">
              <label htmlFor="doc-qual">Qualification</label>
              <input
                id="doc-qual"
                name="qualification"
                value={formData.qualification}
                onChange={handleChange}
                placeholder="MBBS, MD"
              />
            </div>
          </div>
        </section>

        <section className="form-section">
          <h2>Professional Information</h2>

          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="doc-spec">Specialization *</label>
              <select
                id="doc-spec"
                name="specialization"
                value={formData.specialization}
                onChange={handleChange}
                required
              >
                <option value="">Select specialization</option>
                <option value="Cardiology">Cardiology</option>
                <option value="Neurology">Neurology</option>
                <option value="Orthopedics">Orthopedics</option>
                <option value="Dermatology">Dermatology</option>
                <option value="Pediatrics">Pediatrics</option>
                <option value="Gynecology">Gynecology</option>
                <option value="General Medicine">General Medicine</option>
                <option value="ENT">ENT</option>
                <option value="Ophthalmology">Ophthalmology</option>
                <option value="Dentistry">Dentistry</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="doc-dept">Department</label>
              <input
                id="doc-dept"
                name="department"
                value={formData.department}
                onChange={handleChange}
                placeholder="Cardiology Department"
              />
            </div>

            <div className="form-field">
              <label htmlFor="doc-exp">Experience (Years)</label>
              <input
                id="doc-exp"
                type="number"
                name="experience"
                min="0"
                value={formData.experience}
                onChange={handleChange}
                placeholder="8"
              />
            </div>

            <div className="form-field">
              <label htmlFor="doc-fee">Consultation Fee (₹)</label>
              <input
                id="doc-fee"
                type="number"
                name="consultationFee"
                min="0"
                value={formData.consultationFee}
                onChange={handleChange}
                placeholder="800"
              />
            </div>
          </div>
        </section>

        <div className="form-actions">
          <button
            type="button"
            onClick={() => navigate("/doctors")}
            className="btn btn-outline"
          >
            Cancel
          </button>

          <button type="submit" disabled={loading} className="btn btn-primary">
            {loading ? "Registering..." : "Register Doctor"}
          </button>
        </div>
      </form>
    </DashboardLayout>
  );
}

export default DoctorRegistration;
