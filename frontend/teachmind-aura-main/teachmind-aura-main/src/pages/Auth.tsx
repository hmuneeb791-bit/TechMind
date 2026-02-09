import { useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import api from "@/lib/api";

export default function Auth() {
    const [isLogin, setIsLogin] = useState(true);
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (isLogin) {
                // Login uses email and password
                await login({ email, password });
                toast.success("Welcome back!");
                navigate("/");
            } else {
                // Registration uses username, email, and password
                await api.post("/auth/register", {
                    username,
                    email,
                    password,
                    role: "student"
                });
                toast.success("Registration successful! Please log in.");
                setIsLogin(true);
            }
        } catch (error: any) {
            toast.error(error.response?.data?.detail || "Authentication failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-md bg-card rounded-2xl border border-border/50 soft-shadow p-8"
            >
                <div className="flex flex-col items-center mb-8">
                    <div className="w-12 h-12 rounded-xl gradient-lavender flex items-center justify-center mb-4">
                        <Sparkles className="w-6 h-6 text-primary-foreground" />
                    </div>
                    <h1 className="text-2xl font-bold tracking-tight">TeachMind</h1>
                    <p className="text-muted-foreground text-sm mt-1">
                        {isLogin ? "Sign in to your account" : "Create a new account"}
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-1.5">
                        <label className="text-sm font-medium">Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full px-4 py-2 rounded-lg bg-muted/50 border border-border/50 outline-none focus:border-lavender/50 transition-all text-sm"
                            placeholder="email@example.com"
                            required
                        />
                    </div>

                    {!isLogin && (
                        <div className="space-y-1.5">
                            <label className="text-sm font-medium">Username</label>
                            <input
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                className="w-full px-4 py-2 rounded-lg bg-muted/50 border border-border/50 outline-none focus:border-lavender/50 transition-all text-sm"
                                placeholder="johndoe"
                                required
                            />
                        </div>
                    )}

                    <div className="space-y-1.5">
                        <label className="text-sm font-medium">Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-4 py-2 rounded-lg bg-muted/50 border border-border/50 outline-none focus:border-lavender/50 transition-all text-sm"
                            placeholder="••••••••"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-2.5 rounded-lg gradient-lavender text-primary-foreground font-semibold text-sm soft-shadow-lg disabled:opacity-50 mt-2 flex items-center justify-center gap-2"
                    >
                        {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                        {isLogin ? "Sign In" : "Sign Up"}
                    </button>
                </form>

                <div className="mt-6 text-center">
                    <button
                        onClick={() => setIsLogin(!isLogin)}
                        className="text-xs text-muted-foreground hover:text-lavender transition-colors"
                    >
                        {isLogin ? "Don't have an account? Sign up" : "Already have an account? Sign in"}
                    </button>
                </div>
            </motion.div>
        </div>
    );
}
