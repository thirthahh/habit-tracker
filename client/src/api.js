import axios from "axios";

const api = axios.create({ baseURL: "https://habit-tracker-o5kj.onrender.com/api" });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const getHabits = () => api.get("/habits");
export const createHabit = (name) => api.post("/habits", { name });
export const deleteHabit = (id) => api.delete(`/habits/${id}`);
export const logToday = (id) => api.post(`/habits/${id}/log`);
export const registerUser = (email, password) => api.post("/auth/register", { email, password });
export const loginUser = (email, password) => api.post("/auth/login", { email, password });