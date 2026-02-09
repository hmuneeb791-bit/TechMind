import apiClient from "./axios-client";
import { DashboardStats, Progress, ProgressTrack } from "@/types";

export const analyticsApi = {
    // Track progress
    trackProgress: async (data: ProgressTrack): Promise<Progress> => {
        const response = await apiClient.post<Progress>("/analytics/track", data);
        return response.data;
    },

    // Get user progress
    getProgress: async (): Promise<Progress[]> => {
        const response = await apiClient.get<Progress[]>("/analytics/progress");
        return response.data;
    },

    // Get dashboard stats
    getDashboard: async (): Promise<DashboardStats> => {
        const response = await apiClient.get<DashboardStats>("/analytics/dashboard");
        return response.data;
    },

    // Get completion stats
    getStats: async (): Promise<any> => {
        const response = await apiClient.get("/analytics/stats");
        return response.data;
    },

    // Get student analytics (teacher/admin only)
    getStudentAnalytics: async (studentId: number): Promise<any> => {
        const response = await apiClient.get(`/analytics/student/${studentId}`);
        return response.data;
    },

    // Get class analytics (teacher/admin only)
    getClassAnalytics: async (): Promise<any> => {
        const response = await apiClient.get("/analytics/class");
        return response.data;
    },
};
