
import api from "./api";

// Register doctor
export const createDoctor = async (doctorData) => {
  const response = await api.post("/doctors", doctorData);
  return response.data;
};

// Get all doctors
export const getAllDoctors = async (params = {}) => {
  const response = await api.get("/doctors", { params });
  return response.data;
};

// Get doctor details
export const getDoctorById = async (id) => {
  const response = await api.get(`/doctors/${id}`);
  return response.data;
};

// Update doctor
export const updateDoctor = async (id, doctorData) => {
  const response = await api.patch(`/doctors/${id}`, doctorData);
  return response.data;
};

// Update doctor status
export const updateDoctorStatus = async (id, status) => {
  const response = await api.patch(
    `/doctors/${id}/status`,
    { status }
  );

  return response.data;
};
