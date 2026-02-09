import { create } from 'zustand';
import api from '@/lib/api';

interface AuthState {
    user: any | null;
    token: string | null;
    login: (credentials: any) => Promise<void>;
    logout: () => void;
    checkAuth: () => Promise<void>;
}

export const useAuth = create<AuthState>((set) => ({
    user: null,
    token: localStorage.getItem('token'),
    login: async (credentials) => {
        const response = await api.post('/auth/login', credentials);
        const { access_token } = response.data;
        localStorage.setItem('token', access_token);
        set({ token: access_token });
        const userResponse = await api.get('/auth/me');
        set({ user: userResponse.data });
    },
    logout: () => {
        localStorage.removeItem('token');
        set({ user: null, token: null });
    },
    checkAuth: async () => {
        const token = localStorage.getItem('token');
        if (token) {
            try {
                const response = await api.get('/auth/me');
                set({ user: response.data, token });
            } catch (error) {
                localStorage.removeItem('token');
                set({ user: null, token: null });
            }
        }
    },
}));
