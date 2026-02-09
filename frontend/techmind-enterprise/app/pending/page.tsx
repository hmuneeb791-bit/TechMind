"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Clock, CheckCircle2, XCircle } from "lucide-react";

export default function PendingApprovalPage() {
    const { user, refreshUser } = useAuth();
    const [checking, setChecking] = useState(false);

    // Auto-refresh approval status every 30 seconds
    useEffect(() => {
        const interval = setInterval(() => {
            refreshUser();
        }, 30000);

        return () => clearInterval(interval);
    }, [refreshUser]);

    const handleCheckStatus = async () => {
        setChecking(true);
        await refreshUser();
        setTimeout(() => setChecking(false), 1000);
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-amber-50 to-orange-100 dark:from-gray-900 dark:to-gray-800 p-4">
            <Card className="w-full max-w-2xl">
                <CardHeader className="text-center">
                    <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-900">
                        <Clock className="h-8 w-8 text-amber-600 dark:text-amber-400" />
                    </div>
                    <CardTitle className="text-3xl font-bold">Pending Admin Approval</CardTitle>
                    <CardDescription className="text-base">
                        Your account is awaiting administrator approval
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="rounded-lg bg-amber-50 dark:bg-amber-950/30 p-6 space-y-4">
                        <div className="flex items-start gap-3">
                            <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                            <div>
                                <h3 className="font-semibold">Account Created Successfully</h3>
                                <p className="text-sm text-muted-foreground">
                                    Welcome, <span className="font-medium">{user?.username}</span>! Your account has been created.
                                </p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3">
                            <Clock className="h-5 w-5 text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" />
                            <div>
                                <h3 className="font-semibold">Waiting for Approval</h3>
                                <p className="text-sm text-muted-foreground">
                                    An administrator needs to approve your account before you can access all features.
                                </p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3">
                            <XCircle className="h-5 w-5 text-gray-400 mt-0.5 flex-shrink-0" />
                            <div>
                                <h3 className="font-semibold">Limited Access</h3>
                                <p className="text-sm text-muted-foreground">
                                    You can view the interface, but all actions are currently disabled.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <h3 className="font-semibold">What happens next?</h3>
                        <ul className="space-y-2 text-sm text-muted-foreground">
                            <li className="flex items-start gap-2">
                                <span className="text-primary mt-1">•</span>
                                <span>An administrator will review your registration request</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-primary mt-1">•</span>
                                <span>You will be assigned appropriate roles and permissions</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-primary mt-1">•</span>
                                <span>Once approved, you&apos;ll have full access to the platform</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-primary mt-1">•</span>
                                <span>This page will automatically update when your status changes</span>
                            </li>
                        </ul>
                    </div>

                    <div className="flex justify-center pt-4">
                        <Button onClick={handleCheckStatus} disabled={checking} variant="outline">
                            {checking ? "Checking..." : "Check Status Now"}
                        </Button>
                    </div>

                    <p className="text-xs text-center text-muted-foreground">
                        This page automatically checks for updates every 30 seconds
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}
