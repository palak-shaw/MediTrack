
import api from "./api";

const patientService = {
  register: async (patientData) => {
    const response = await api.post("/patients", patientData);
    return response.data;
  },

  getAll: async (params = {}) => {
    const response = await api.get("/patients", { params });
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/patients/${id}`);
    return response.data;
  },

  update: async (id, data) => {
    const response = await api.patch(`/patients/${id}`, data);
    return response.data;
  },

  getMyProfile: async () => {
    const response = await api.get("/patients/my-profile");
    return response.data;
  },

  lookupQR: async (patientId) => {
    const response = await api.post("/patients/qr-lookup", {
      patientId,
    });
    return response.data;
  },

  regenerateQR: async (id) => {
    const response = await api.post(
      `/patients/${id}/regenerate-qr`
    );
    return response.data;
  },
};

export default patientService;
