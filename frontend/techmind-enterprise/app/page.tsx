"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { UserRole } from "@/types";

export default function HomePage() {
    const { user, loading, isAuthenticated, isApproved } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading) {
            if (!isAuthenticated) {
                router.push("/login");
            } else if (!isApproved) {
                router.push("/pending");
            } else {
                // Redirect to role-specific dashboard
                switch (user?.role) {
                    case UserRole.ADMIN:
                        router.push("/admin");
                        break;
                    case UserRole.TEACHER:
                        router.push("/teacher");
                        break;
                    case UserRole.STUDENT:
                        router.push("/student");
                        break;
                    default:
                        router.push("/login");
                }
            }
        }
    }, [user, loading, isAuthenticated, isApproved, router]);

    return (
        <div className="flex h-screen items-center justify-center">
            <div className="text-center">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto"></div>
                <p className="mt-4 text-muted-foreground">Redirecting...</p>
            </div>
        </div>
    );
}
