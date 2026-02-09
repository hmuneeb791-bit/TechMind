"use client";

import { useEffect, useState } from "react";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { UserRole } from "@/types";
import {
    Activity,
    Cpu,
    Database,
    Globe,
    HardDrive,
    ShieldCheck,
    Zap,
    AlertCircle,
    RefreshCw
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

export default function SystemMonitoringPage() {
    const [uptime, setUptime] = useState("00:00:00");

    useEffect(() => {
        const timer = setInterval(() => {
            const now = new Date();
            setUptime(now.toLocaleTimeString());
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    return (
        <ProtectedRoute requiredRole={[UserRole.ADMIN]}>
            <DashboardLayout>
                <div className="space-y-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold flex items-center gap-2">
                                <Activity className="h-8 w-8 text-primary" />
                                System Health
                            </h1>
                            <p className="text-muted-foreground">Real-time monitoring of infrastructure and AI services.</p>
                        </div>
                        <Button variant="outline" size="sm">
                            <RefreshCw className="mr-2 h-4 w-4" />
                            Refresh Node
                        </Button>
                    </div>

                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">API Response</CardTitle>
                                <Zap className="h-4 w-4 text-amber-500" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">124ms</div>
                                <p className="text-xs text-muted-foreground">Stable latency</p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Uptime</CardTitle>
                                <ShieldCheck className="h-4 w-4 text-green-500" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">99.9%</div>
                                <p className="text-xs text-muted-foreground">Last 30 days</p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">RAG Workers</CardTitle>
                                <Cpu className="h-4 w-4 text-blue-500" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">4 / 4</div>
                                <p className="text-xs text-muted-foreground">Active processes</p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">DB Status</CardTitle>
                                <Database className="h-4 w-4 text-indigo-500" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-green-500">Connected</div>
                                <p className="text-xs text-muted-foreground">PostgreSQL 15</p>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="grid gap-6 lg:grid-cols-2">
                        <Card>
                            <CardHeader>
                                <CardTitle>Resource Utilization</CardTitle>
                                <CardDescription>Server-side load processing</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="space-y-2">
                                    <div className="flex justify-between text-sm">
                                        <span className="flex items-center gap-2"><Cpu className="h-4 w-4" /> CPU Load</span>
                                        <span className="font-bold">24%</span>
                                    </div>
                                    <Progress value={24} className="h-2" />
                                </div>

                                <div className="space-y-2">
                                    <div className="flex justify-between text-sm">
                                        <span className="flex items-center gap-2"><HardDrive className="h-4 w-4" /> Memory (8GB)</span>
                                        <span className="font-bold">4.2GB</span>
                                    </div>
                                    <Progress value={52} className="h-2" />
                                </div>

                                <div className="space-y-2">
                                    <div className="flex justify-between text-sm">
                                        <span className="flex items-center gap-2"><Globe className="h-4 w-4" /> Ingress Traffic</span>
                                        <span className="font-bold">12.4 MB/s</span>
                                    </div>
                                    <Progress value={35} color="bg-blue-500" className="h-2" />
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>AI Agent Metrics</CardTitle>
                                <CardDescription>Live processing of LLM requests</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="p-4 rounded-lg bg-muted/50 border space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <p className="text-xs text-muted-foreground">Tokens Processed</p>
                                            <p className="text-lg font-bold">1.2M</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-muted-foreground">Inference Avg</p>
                                            <p className="text-lg font-bold">1.5s</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 p-2 rounded bg-background border text-xs">
                                        <AlertCircle className="h-3 w-3 text-amber-500" />
                                        <span>System notice: High demand on RAG embedding worker #2</span>
                                    </div>
                                </div>

                                <div className="mt-6 flex items-center justify-between text-sm">
                                    <span className="font-medium">Active Sessions</span>
                                    <div className="flex -space-x-2">
                                        {Array.from({ length: 5 }).map((_, i) => (
                                            <div key={i} className="h-6 w-6 rounded-full border-2 border-background bg-muted" />
                                        ))}
                                        <div className="h-6 w-6 rounded-full border-2 border-background bg-primary flex items-center justify-center text-[10px] text-white font-bold">+12</div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </DashboardLayout>
        </ProtectedRoute>
    );
}
