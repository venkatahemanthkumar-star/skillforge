import axios from 'axios';
const configuredApiUrl = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');
const productionApiRoot = configuredApiUrl && !/\/api$/i.test(configuredApiUrl)
	? `${configuredApiUrl}/api`
	: (configuredApiUrl || '/api');
const apiBaseUrl = import.meta.env.DEV ? '/api' : productionApiRoot;
export const api = axios.create({ baseURL: apiBaseUrl, withCredentials: true, headers: { 'Content-Type': 'application/json' } });
api.interceptors.response.use(response => response, error => {
	const message = error.response?.data?.message
		|| (error.request ? 'SkillForge could not reach its API. Make sure both development servers are running with npm run dev.' : 'The request could not be sent. Please try again.');
	return Promise.reject(new Error(message));
});
export type ApiEnvelope<T> = { success: boolean; data: T };
