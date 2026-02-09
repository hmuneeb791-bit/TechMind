// User and Authentication Types
export enum UserRole {
    ADMIN = "admin",
    TEACHER = "teacher",
    STUDENT = "student",
    VISITOR = "visitor",
}

export enum ApprovalStatus {
    PENDING = "pending",
    APPROVED = "approved",
    REJECTED = "rejected",
}

export interface User {
    id: number;
    username: string;
    email: string;
    role: UserRole;
    is_active: boolean;
    is_approved: boolean;
    created_at: string;
    updated_at: string;
    student_profile?: StudentProfile;
    teacher_profile?: TeacherProfile;
}

export interface StudentProfile {
    id: number;
    user_id: number;
    grade_level?: string;
    learning_style?: string;
    weak_areas?: string;
    strengths?: string;
    total_score: number;
    completed_courses: number;
}

export interface TeacherProfile {
    id: number;
    user_id: number;
    subject_specialization?: string;
    years_experience?: number;
    bio?: string;
    total_students: number;
}

// Authentication
export interface LoginRequest {
    username: string;
    password: string;
}

export interface RegisterRequest {
    username: string;
    email: string;
    password: string;
    role: UserRole;
}

export interface AuthResponse {
    access_token: string;
    token_type: string;
}

// Content Types
export interface Content {
    id: number;
    title: string;
    description?: string;
    content_type: string;
    file_path?: string;
    external_url?: string;
    category?: string;
    tags?: string[];
    uploaded_by: number;
    access_level: UserRole;
    is_active: boolean;
    download_count: number;
    created_at: string;
    updated_at: string;
}

export interface ContentUploadRequest {
    title: string;
    description?: string;
    content_type: string;
    category?: string;
    tags?: string[];
    file?: File;
    external_url?: string;
}

// Analytics Types
export interface ProgressTrack {
    content_id: number;
    time_spent: number;
    progress_percentage: number;
}

export interface Progress {
    id: number;
    student_id: number;
    content_id: number;
    completion_percentage: number;
    time_spent: number;
    last_accessed: string;
    is_completed: boolean;
}

export interface DashboardStats {
    total_users?: number;
    total_content?: number;
    total_quizzes?: number;
    active_students?: number;
    completion_rate?: number;
    avg_score?: number;
    learning_streak?: number;
    completed_courses?: number;
    total_time_spent?: number;
}

// Quiz Types
export interface QuizQuestion {
    question: string;
    options: string[];
    correct_answer: number;
    explanation?: string;
}

export interface Quiz {
    id: number;
    title: string;
    description?: string;
    category?: string;
    difficulty: string;
    questions: QuizQuestion[];
    total_points: number;
    time_limit?: number;
    created_by: number;
    is_active: boolean;
    created_at: string;
}

export interface QuizSubmission {
    quiz_id: number;
    answers: number[];
}

export interface QuizResult {
    id: number;
    quiz_id: number;
    student_id: number;
    score: number;
    answers: number[];
    time_taken: number;
    completed_at: string;
}

// Chat Types
export interface Message {
    id: number;
    room_id: string;
    sender_id: number;
    recipient_id?: number;
    content: string;
    is_encrypted: boolean;
    is_group: boolean;
    created_at: string;
    sender?: User;
}

export interface ChatMessage {
    content: string;
    recipient_id?: number;
    is_group: boolean;
}

// AI Agent Types
export interface AgentQuery {
    query: string;
    force_agent?: string;
    context?: Record<string, any>;
}

export interface AgentResponse {
    success: boolean;
    response: string;
    agent_used: string;
    confidence: number;
    metadata?: {
        provider: string;
        model: string;
        has_context: boolean;
    };
}

// Approval Types
export interface Approval {
    id: number;
    user_id: number;
    approver_id?: number;
    status: ApprovalStatus;
    notes?: string;
    created_at: string;
    updated_at: string;
    user?: User;
}

export interface ApprovalAction {
    user_id: number;
    status: ApprovalStatus;
    role?: UserRole;
    notes?: string;
}

// API Response Types
export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    message?: string;
    error?: string;
}

export interface PaginatedResponse<T> {
    items: T[];
    total: number;
    page: number;
    page_size: number;
    total_pages: number;
}
