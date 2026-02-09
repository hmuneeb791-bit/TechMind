"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { UserRole } from "@/types";

interface ProtectedRouteProps {
    children: React.ReactNode;
    requiredRole?: UserRole[];
    requireApproval?: boolean;
}

export default function ProtectedRoute({
    children,
    requiredRole,
    requireApproval = true,
}: ProtectedRouteProps) {
    const { user, loading, isAuthenticated, isApproved } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading) {
            // Not authenticated - redirect to login
            if (!isAuthenticated) {
                router.push("/login");
                return;
            }

            // Authenticated but not approved - redirect to pending page
            if (requireApproval && !isApproved) {
                router.push("/pending");
                return;
            }

            // Check role requirements
            if (requiredRole && user && !requiredRole.includes(user.role)) {
                // Redirect to appropriate dashboard based on role
                switch (user.role) {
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
                        router.push("/");
                }
            }
        }
    }, [loading, isAuthenticated, isApproved, user, requiredRole, requireApproval, router]);

    // Show loading state
    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center">
                <div className="text-center">
                    <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto"></div>
                    <p className="mt-4 text-muted-foreground">Loading...</p>
                </div>
            </div>
        );
    }

    // Show nothing while redirecting
    if (!isAuthenticated || (requireApproval && !isApproved)) {
        return null;
    }

    // Check role authorization
    if (requiredRole && user && !requiredRole.includes(user.role)) {
        return null;
    }

    return <>{children}</>;
}
