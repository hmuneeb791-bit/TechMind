"use client";

import { useEffect, useState } from "react";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { UserRole, Approval, ApprovalStatus } from "@/types";
import { usersApi } from "@/lib/api/users.api";
import { CheckCircle, XCircle, Clock } from "lucide-react";

export default function ApprovalsPage() {
    const [approvals, setApprovals] = useState<Approval[]>([]);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState<number | null>(null);

    useEffect(() => {
        fetchApprovals();
    }, []);

    const fetchApprovals = async () => {
        try {
            const data = await usersApi.getPendingApprovals();
            setApprovals(data);
        } catch (error) {
            console.error("Failed to fetch approvals:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleApproval = async (userId: number, status: ApprovalStatus, role?: UserRole) => {
        setProcessing(userId);
        try {
            await usersApi.updateApproval({
                user_id: userId,
                status,
                role,
                notes: status === ApprovalStatus.APPROVED ? "Approved by admin" : "Rejected by admin",
            });
            // Refresh the list
            await fetchApprovals();
        } catch (error) {
            console.error("Failed to update approval:", error);
            alert("Failed to update approval status");
        } finally {
            setProcessing(null);
        }
    };

    if (loading) {
        return (
            <ProtectedRoute requiredRole={[UserRole.ADMIN]}>
                <DashboardLayout>
                    <div className="flex items-center justify-center h-64">
                        <div className="text-center">
                            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto"></div>
                            <p className="mt-4 text-muted-foreground">Loading approvals...</p>
                        </div>
                    </div>
                </DashboardLayout>
            </ProtectedRoute>
        );
    }

    return (
        <ProtectedRoute requiredRole={[UserRole.ADMIN]}>
            <DashboardLayout>
                <div className="space-y-6">
                    <div>
                        <h1 className="text-3xl font-bold">User Approvals</h1>
                        <p className="text-muted-foreground">Review and approve pending user registrations</p>
                    </div>

                    {approvals.length === 0 ? (
                        <Card>
                            <CardContent className="flex flex-col items-center justify-center py-12">
                                <CheckCircle className="h-12 w-12 text-green-500 mb-4" />
                                <h3 className="text-lg font-semibold mb-2">All Caught Up!</h3>
                                <p className="text-muted-foreground text-center">
                                    There are no pending user approvals at the moment.
                                </p>
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="space-y-4">
                            {approvals.map((approval) => (
                                <Card key={approval.id}>
                                    <CardHeader>
                                        <div className="flex items-start justify-between">
                                            <div>
                                                <CardTitle className="flex items-center gap-2">
                                                    {approval.user?.username}
                                                    <span className="inline-flex items-center rounded-full bg-amber-100 dark:bg-amber-900 px-2.5 py-0.5 text-xs font-medium text-amber-800 dark:text-amber-200">
                                                        <Clock className="mr-1 h-3 w-3" />
                                                        Pending
                                                    </span>
                                                </CardTitle>
                                                <CardDescription>
                                                    {approval.user?.email} • Requested role: {" "}
                                                    <span className="capitalize font-medium">{approval.user?.role}</span>
                                                </CardDescription>
                                            </div>
                                        </div>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="space-y-4">
                                            <div className="grid grid-cols-2 gap-4 text-sm">
                                                <div>
                                                    <span className="text-muted-foreground">Registered:</span>
                                                    <p className="font-medium">
                                                        {new Date(approval.created_at).toLocaleDateString()}
                                                    </p>
                                                </div>
                                                <div>
                                                    <span className="text-muted-foreground">User ID:</span>
                                                    <p className="font-medium">{approval.user_id}</p>
                                                </div>
                                            </div>

                                            <div className="flex gap-2">
                                                <Button
                                                    onClick={() =>
                                                        handleApproval(
                                                            approval.user_id,
                                                            ApprovalStatus.APPROVED,
                                                            approval.user?.role
                                                        )
                                                    }
                                                    disabled={processing === approval.user_id}
                                                    className="flex-1"
                                                >
                                                    <CheckCircle className="mr-2 h-4 w-4" />
                                                    {processing === approval.user_id ? "Processing..." : "Approve"}
                                                </Button>
                                                <Button
                                                    onClick={() =>
                                                        handleApproval(approval.user_id, ApprovalStatus.REJECTED)
                                                    }
                                                    disabled={processing === approval.user_id}
                                                    variant="destructive"
                                                    className="flex-1"
                                                >
                                                    <XCircle className="mr-2 h-4 w-4" />
                                                    Reject
                                                </Button>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )}
                </div>
            </DashboardLayout>
        </ProtectedRoute>
    );
}
