"use client";

import { useEffect, useState } from "react";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { UserRole } from "@/types";
import { analyticsApi } from "@/lib/api/analytics.api";
import { BarChart3, TrendingUp, Calendar, Trophy, Zap, Target, BookOpen } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function StudentProgressPage() {
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const data = await analyticsApi.getDashboard();
                setStats(data);
            } catch (error) {
                console.error("Failed to fetch progress stats:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    return (
        <ProtectedRoute requiredRole={[UserRole.STUDENT]}>
            <DashboardLayout>
                <div className="space-y-8 max-w-6xl mx-auto">
                    <div>
                        <h1 className="text-3xl font-bold flex items-center gap-2">
                            <BarChart3 className="h-8 w-8 text-primary" />
                            Performance Analytics
                        </h1>
                        <p className="text-muted-foreground">In-depth analysis of your learning journey and academic performance.</p>
                    </div>

                    <div className="grid gap-6 md:grid-cols-3">
                        <Card className="bg-primary text-primary-foreground border-none">
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-medium opacity-80 uppercase tracking-wider">Course Mastery</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-4xl font-bold">84%</div>
                                <div className="text-xs mt-1 opacity-70 flex items-center gap-1">
                                    <TrendingUp className="h-3 w-3" /> +5% from last month
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="bg-indigo-600 text-white border-none">
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-medium opacity-80 uppercase tracking-wider">Quiz Accuracy</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-4xl font-bold">92%</div>
                                <div className="text-xs mt-1 opacity-70">Average across 12 assessments</div>
                            </CardContent>
                        </Card>

                        <Card className="bg-slate-900 text-white border-none">
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-medium opacity-80 uppercase tracking-wider">Attendance Rate</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-4xl font-bold">98%</div>
                                <div className="text-xs mt-1 opacity-70">Consistent engagement</div>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="grid gap-6 lg:grid-cols-2">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Target className="h-5 w-5 text-primary" />
                                    Skill Proficiency
                                </CardTitle>
                                <CardDescription>Your competency levels across different subjects</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                {[
                                    { skill: "Mathematics", level: 90, color: "bg-blue-500" },
                                    { skill: "Physics", level: 75, color: "bg-green-500" },
                                    { skill: "Programming", level: 95, color: "bg-purple-500" },
                                    { skill: "Literature", level: 60, color: "bg-orange-500" },
                                ].map((s) => (
                                    <div key={s.skill} className="space-y-2">
                                        <div className="flex justify-between text-sm">
                                            <span className="font-medium">{s.skill}</span>
                                            <span className="text-muted-foreground">{s.level}%</span>
                                        </div>
                                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                                            <div className={cn("h-full", s.color)} style={{ width: `${s.level}%` }} />
                                        </div>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Zap className="h-5 w-5 text-amber-500" />
                                    Recent Achievements
                                </CardTitle>
                                <CardDescription>Badges and milestones you've recently earned</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-2 gap-4">
                                    {[
                                        { name: "Early Bird", date: "2 days ago", icon: Clock },
                                        { name: "Quiz Master", date: "1 week ago", icon: Trophy },
                                        { name: "Fast Learner", date: "3 days ago", icon: Zap },
                                        { name: "Course Finisher", date: "昨天", icon: CheckCircle2 },
                                    ].map((a) => (
                                        <div key={a.name} className="flex items-center gap-3 p-3 rounded-lg border bg-muted/30">
                                            <div className="p-2 bg-background rounded-full border shadow-sm">
                                                <a.icon className="h-4 w-4 text-primary" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold">{a.name}</p>
                                                <p className="text-[10px] text-muted-foreground">{a.date}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Calendar className="h-5 w-5 text-primary" />
                                Learning Activity
                            </CardTitle>
                            <CardDescription>Your daily engagement over the last 30 days</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="h-32 flex items-end gap-1 px-2">
                                {Array.from({ length: 30 }).map((_, i) => (
                                    <div
                                        key={i}
                                        className="flex-1 bg-primary/20 hover:bg-primary transition-colors rounded-t-sm"
                                        style={{ height: `${Math.random() * 100}%` }}
                                        title={`Day ${i + 1}`}
                                    />
                                ))}
                            </div>
                            <div className="flex justify-between mt-2 text-[10px] text-muted-foreground px-2">
                                <span>30 days ago</span>
                                <span>Today</span>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </DashboardLayout>
        </ProtectedRoute>
    );
}
