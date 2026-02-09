import apiClient from "./axios-client";
import { User, Approval, ApprovalAction, ApprovalStatus } from "@/types";

export const usersApi = {
    // Get all users (admin only)
    getAll: async (): Promise<User[]> => {
        const response = await apiClient.get<User[]>("/users");
        return response.data;
    },

    // Get pending approvals (admin only)
    getPendingApprovals: async (): Promise<Approval[]> => {
        const response = await apiClient.get<Approval[]>("/users/pending-approvals");
        return response.data;
    },

    // Approve/reject user (admin only)
    updateApproval: async (data: ApprovalAction): Promise<User> => {
        const response = await apiClient.post<User>("/users/approve", data);
        return response.data;
    },

    // Update user role (admin only)
    updateRole: async (userId: number, role: string): Promise<User> => {
        const response = await apiClient.put<User>(`/users/${userId}/role`, { role });
        return response.data;
    },

    // Get user approval status
    getApprovalStatus: async (userId: number): Promise<Approval> => {
        const response = await apiClient.get<Approval>(`/users/${userId}/approval-status`);
        return response.data;
    },
};
