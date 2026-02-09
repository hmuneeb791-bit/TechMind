"use client";

import { useEffect, useState } from "react";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { UserRole, Content } from "@/types";
import { contentApi } from "@/lib/api/content.api";
import { GraduationCap, ArrowRight, CheckCircle2, Circle, Clock, PlayCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function LearningPathPage() {
    const [courses, setCourses] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Mocking a sequential learning path
        const mockPath = [
            { id: 1, title: "Foundations of Computer Science", status: "completed", duration: "4h 20m" },
            { id: 2, title: "Advanced Data Structures", status: "current", duration: "6h 15m" },
            { id: 3, title: "Algorithm Design & Analysis", status: "locked", duration: "8h 0m" },
            { id: 4, title: "Artificial Intelligence Ethics", status: "locked", duration: "3h 45m" },
        ];
        setCourses(mockPath);
        setLoading(false);
    }, []);

    return (
        <ProtectedRoute requiredRole={[UserRole.STUDENT]}>
            <DashboardLayout>
                <div className="max-w-3xl mx-auto space-y-8">
                    <div>
                        <h1 className="text-3xl font-bold flex items-center gap-2">
                            <GraduationCap className="h-8 w-8 text-primary" />
                            Your Learning Path
                        </h1>
                        <p className="text-muted-foreground">Follow this structured curriculum to achieve your learning goals.</p>
                    </div>

                    <div className="relative space-y-0">
                        {/* The vertical connector line */}
                        <div className="absolute left-[27px] top-6 bottom-6 w-0.5 bg-border z-0" />

                        {courses.map((course, index) => (
                            <div key={course.id} className="relative pl-14 pb-8 last:pb-0 z-10">
                                <div className={cn(
                                    "absolute left-0 top-1 h-[56px] w-[56px] rounded-full border-4 bg-background flex items-center justify-center transition-colors",
                                    course.status === "completed" ? "border-green-500" :
                                        course.status === "current" ? "border-primary animate-pulse" : "border-muted"
                                )}>
                                    {course.status === "completed" ? (
                                        <CheckCircle2 className="h-7 w-7 text-green-500" />
                                    ) : course.status === "current" ? (
                                        <PlayCircle className="h-7 w-7 text-primary" />
                                    ) : (
                                        <Circle className="h-7 w-7 text-muted-foreground/30" />
                                    )}
                                </div>

                                <Card className={cn(
                                    "border-l-4 transition-all hover:translate-x-1",
                                    course.status === "completed" ? "border-l-green-500 opacity-80" :
                                        course.status === "current" ? "border-l-primary shadow-md" : "border-l-muted opacity-50"
                                )}>
                                    <CardHeader className="p-4 flex flex-row items-center justify-between">
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                                                    Module 0{index + 1}
                                                </span>
                                                {course.status === "current" && (
                                                    <Badge variant="default" className="text-[10px] h-4">IN PROGRESS</Badge>
                                                )}
                                            </div>
                                            <CardTitle className="text-xl">{course.title}</CardTitle>
                                            <div className="flex items-center gap-3 text-xs text-muted-foreground">
                                                <span className="flex items-center gap-1">
                                                    <Clock className="h-3 w-3" /> {course.duration}
                                                </span>
                                                <span>•</span>
                                                <span className="capitalize">{course.status}</span>
                                            </div>
                                        </div>
                                        {course.status !== "locked" && (
                                            <Button size="sm">
                                                {course.status === "completed" ? "Review" : "Continue"}
                                                <ArrowRight className="ml-2 h-4 w-4" />
                                            </Button>
                                        )}
                                    </CardHeader>
                                </Card>
                            </div>
                        ))}
                    </div>

                    <div className="p-6 rounded-xl border bg-card text-center space-y-4">
                        <h3 className="font-semibold text-lg">Achieve Your Next Milestone</h3>
                        <p className="text-sm text-muted-foreground">
                            Complete "Advanced Data Structures" to unlock the Algorithm Design module and earn your first certificate.
                        </p>
                        <div className="w-full h-2 bg-muted rounded-full overflow-hidden max-w-sm mx-auto">
                            <div className="h-full bg-primary" style={{ width: "45%" }} />
                        </div>
                        <p className="text-xs font-bold">45% OF PATH COMPLETED</p>
                    </div>
                </div>
            </DashboardLayout>
        </ProtectedRoute>
    );
}
