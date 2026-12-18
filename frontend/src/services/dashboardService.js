import api from "./api";

export const getDashboardStats = async () => {
  const response = await api.get("/dashboard/stats");
  return response.data.data;
};

export const getAppointmentOverview = async () => {
  const response = await api.get("/dashboard/appointments");
  return response.data.data;
};
