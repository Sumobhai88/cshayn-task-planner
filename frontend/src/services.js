import axios from "axios";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api";

export const api = axios.create({
  baseURL: API_BASE
});

export async function getDashboard(userId = 1) {
  const response = await api.get(`/tasks/dashboard/?user_id=${userId}`);
  return response.data;
}

export async function createTask(payload) {
  const response = await api.post("/tasks/", payload);
  return response.data;
}

export async function parseVoiceAndCreate(payload) {
  const response = await api.post("/voice-commands/parse-and-create/", payload);
  return response.data;
}

export async function getAllTasks() {
  const response = await api.get("/tasks/");
  return response.data;
}

export async function updateReminder(reminderId, payload) {
  const response = await api.patch(`/reminders/${reminderId}/`, payload);
  return response.data;
}

export async function getPendingNotifications(userId = 1) {
  const response = await api.get(`/notifications/pending/?user_id=${userId}`);
  return response.data;
}

export async function updateTask(taskId, payload) {
  const response = await api.patch(`/tasks/${taskId}/`, payload);
  return response.data;
}

export async function deleteTask(taskId) {
  const response = await api.delete(`/tasks/${taskId}/`);
  return response.data;
}
