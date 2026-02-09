import apiClient from "./axios-client";
import { AgentQuery, AgentResponse } from "@/types";

export const agentApi = {
    // Query AI agent
    query: async (data: AgentQuery): Promise<AgentResponse> => {
        const response = await apiClient.post<AgentResponse>("/agent/query", data);
        return response.data;
    },

    // Ingest document to RAG
    ingest: async (contentId: number): Promise<any> => {
        const response = await apiClient.post("/agent/ingest", { content_id: contentId });
        return response.data;
    },

    // Search knowledge base
    search: async (query: string): Promise<any> => {
        const response = await apiClient.get("/agent/search", {
            params: { q: query },
        });
        return response.data;
    },

    // Context-aware query
    contextQuery: async (data: AgentQuery): Promise<AgentResponse> => {
        const response = await apiClient.post<AgentResponse>("/agent/context", data);
        return response.data;
    },
};
