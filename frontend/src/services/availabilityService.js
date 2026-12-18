import api from "./api";

export const saveAvailability = async (payload) => {
  const response = await api.post("/availability", payload);
  return response.data;
};

export const getAllAvailability = async (params = {}) => {
  const response = await api.get("/availability", { params });
  return response.data;
};

export const getDoctorAvailability = async (doctorId) => {
  const response = await api.get(`/availability/doctor/${doctorId}`);
  return response.data;
};

export const deleteAvailability = async (id) => {
  const response = await api.delete(`/availability/${id}`);
  return response.data;
};
