"use client";

import { useEffect, useState } from "react";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import DashboardLayout from "@/components/layout/DashboardLayout";
import ContentCard from "@/components/shared/ContentCard";
import { UserRole, Content } from "@/types";
import { contentApi } from "@/lib/api/content.api";
import { analyticsApi } from "@/lib/api/analytics.api";
import { BookOpen, Search, Loader2, Compass, CheckCircle2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";

export default function StudentCoursesPage() {
    const { user } = useAuth();
    const [content, setContent] = useState<Content[]>([]);
    const [enrolledIds, setEnrolledIds] = useState<number[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [allContent, dashboard] = await Promise.all([
                contentApi.getAll(),
                analyticsApi.getDashboard()
            ]);
            setContent(allContent);
            // Mocking enrollment data from dashboard if possible, or just local state for now
            // In a real app, there'd be an /enrollments/me endpoint
            setEnrolledIds([1, 2]); // Mock enrolled
        } catch (error) {
            console.error("Failed to fetch courses:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleEnroll = async (course: Content) => {
        // In a real app: await enrollApi.enroll(course.id)
        setEnrolledIds([...enrolledIds, course.id]);
    };

    const filteredContent = content.filter(item =>
        item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.category?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <ProtectedRoute requiredRole={[UserRole.STUDENT]}>
            <DashboardLayout>
                <div className="space-y-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <h1 className="text-3xl font-bold flex items-center gap-2">
                                <Compass className="h-8 w-8 text-primary" />
                                Course Discovery
                            </h1>
                            <p className="text-muted-foreground">Find and enroll in new learning modules tailored for you.</p>
                        </div>

                        <div className="relative w-full md:w-80">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search subjects..."
                                className="pl-10"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {loading ? (
                            Array.from({ length: 4 }).map((_, i) => (
                                <div key={i} className="h-[350px] rounded-xl bg-muted animate-pulse" />
                            ))
                        ) : filteredContent.length === 0 ? (
                            <div className="col-span-full py-20 text-center">
                                <p className="text-muted-foreground">No courses matching your criteria found.</p>
                            </div>
                        ) : (
                            filteredContent.map((item) => (
                                <div key={item.id} className="relative">
                                    <ContentCard
                                        content={item}
                                        onEnroll={enrolledIds.includes(item.id) ? undefined : handleEnroll}
                                        isEnrolled={enrolledIds.includes(item.id)}
                                        onView={() => window.open(item.external_url || `/api/content/${item.id}`, '_blank')}
                                    />
                                    {enrolledIds.includes(item.id) && (
                                        <div className="absolute top-2 left-2">
                                            <Badge variant="success" className="shadow-sm">
                                                <CheckCircle2 className="h-3 w-3 mr-1" />
                                                Enrolled
                                            </Badge>
                                        </div>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </DashboardLayout>
        </ProtectedRoute>
    );
}
