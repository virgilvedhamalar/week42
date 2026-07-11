import axios from "axios";
import { AuthResponse, User, Task, DbStatus } from "../types";

// Base API setup. Using relative URL `/api` allows the frontend to request the same origin.
// In dev or on Render, this automatically routes properly.
const API = axios.create({
  baseURL: "/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach Authorization Token on every request if present
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const apiService = {
  // DB status check
  async getDbStatus(): Promise<DbStatus> {
    const response = await API.get<DbStatus>("/db-status");
    return response.data;
  },

  // Auth operations
  async login(credentials: { email: string; password: string }): Promise<AuthResponse> {
    const response = await API.post<AuthResponse>("/auth/login", credentials);
    if (response.data.token) {
      localStorage.setItem("token", response.data.token);
    }
    return response.data;
  },

  async register(data: { name: string; email: string; password: string }): Promise<AuthResponse> {
    const response = await API.post<AuthResponse>("/auth/register", data);
    if (response.data.token) {
      localStorage.setItem("token", response.data.token);
    }
    return response.data;
  },

  async getProfile(): Promise<User> {
    const response = await API.get<User>("/auth/profile");
    return response.data;
  },

  logout(): void {
    localStorage.removeItem("token");
  },

  // Task CRUD operations
  async getTasks(): Promise<Task[]> {
    const response = await API.get<Task[]>("/tasks");
    return response.data;
  },

  async getTaskById(id: string): Promise<Task> {
    const response = await API.get<Task>(`/tasks/${id}`);
    return response.data;
  },

  async createTask(task: Partial<Task>): Promise<Task> {
    const response = await API.post<Task>("/tasks", task);
    return response.data;
  },

  async updateTask(id: string, task: Partial<Task>): Promise<Task> {
    const response = await API.put<Task>(`/tasks/${id}`, task);
    return response.data;
  },

  async deleteTask(id: string): Promise<{ message: string }> {
    const response = await API.delete<{ message: string }>(`/tasks/${id}`);
    return response.data;
  },
};
