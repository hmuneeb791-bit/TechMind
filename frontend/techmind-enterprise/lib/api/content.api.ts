import apiClient from "./axios-client";
import { Content, ContentUploadRequest } from "@/types";

export const contentApi = {
    // Upload content
    upload: async (data: ContentUploadRequest): Promise<Content> => {
        const formData = new FormData();
        formData.append("title", data.title);
        formData.append("content_type", data.content_type);

        if (data.description) formData.append("description", data.description);
        if (data.category) formData.append("category", data.category);
        if (data.tags) formData.append("tags", JSON.stringify(data.tags));
        if (data.file) formData.append("file", data.file);
        if (data.external_url) formData.append("external_url", data.external_url);

        const response = await apiClient.post<Content>("/content/upload", formData, {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        });
        return response.data;
    },

    // Get all content
    getAll: async (): Promise<Content[]> => {
        const response = await apiClient.get<Content[]>("/content/");
        return response.data;
    },

    // Get content by ID
    getById: async (id: number): Promise<Content> => {
        const response = await apiClient.get<Content>(`/content/${id}`);
        return response.data;
    },

    // Delete content
    delete: async (id: number): Promise<void> => {
        await apiClient.delete(`/content/${id}`);
    },

    // Download content
    download: async (id: number): Promise<Blob> => {
        const response = await apiClient.get(`/content/${id}/download`, {
            responseType: "blob",
        });
        return response.data;
    },
};
