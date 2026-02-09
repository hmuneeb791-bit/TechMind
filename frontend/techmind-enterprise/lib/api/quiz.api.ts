import apiClient from "./axios-client";
import { Quiz, QuizResult, QuizSubmission } from "@/types";

export const quizApi = {
    // Generate quiz with AI
    generate: async (data: {
        content_id: number;
        num_questions: number;
        difficulty: string;
    }): Promise<Quiz> => {
        const response = await apiClient.post<Quiz>("/features/quiz/generate", data);
        return response.data;
    },

    // Get quiz by ID
    getById: async (id: number): Promise<Quiz> => {
        const response = await apiClient.get<Quiz>(`/features/quiz/${id}`);
        return response.data;
    },

    // Get quizzes for content
    getByContent: async (contentId: number): Promise<Quiz[]> => {
        const response = await apiClient.get<Quiz[]>(`/features/quiz/content/${contentId}`);
        return response.data;
    },

    // Submit quiz answers
    submit: async (data: QuizSubmission): Promise<QuizResult> => {
        const response = await apiClient.post<QuizResult>("/features/quiz/submit", data);
        return response.data;
    },

    // Get quiz history
    getHistory: async (): Promise<QuizResult[]> => {
        const response = await apiClient.get<QuizResult[]>("/features/quiz/history");
        return response.data;
    },

    // Get quiz result
    getResult: async (id: number): Promise<QuizResult> => {
        const response = await apiClient.get<QuizResult>(`/features/quiz/results/${id}`);
        return response.data;
    },
};
