import axios from 'axios';
export const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api', withCredentials: true, headers: { 'Content-Type': 'application/json' } });
api.interceptors.response.use(response => response, error => { const message = error.response?.data?.message || 'Unable to reach SkillForge. Check that the API is running.'; return Promise.reject(new Error(message)); });
export type ApiEnvelope<T> = { success: boolean; data: T };
