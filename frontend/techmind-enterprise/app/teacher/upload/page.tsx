"use client";

import ProtectedRoute from "@/components/auth/ProtectedRoute";
import DashboardLayout from "@/components/layout/DashboardLayout";
import ContentUpload from "@/components/teacher/ContentUpload";
import { UserRole } from "@/types";
import { UploadCloud, History, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function UploadPage() {
    return (
        <ProtectedRoute requiredRole={[UserRole.TEACHER, UserRole.ADMIN]}>
            <DashboardLayout>
                <div className="max-w-4xl mx-auto space-y-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <h1 className="text-3xl font-bold flex items-center gap-2">
                                <UploadCloud className="h-8 w-8 text-primary" />
                                Publish Content
                            </h1>
                            <p className="text-muted-foreground">
                                Upload new learning materials, documents, or external video links.
                            </p>
                        </div>

                        <Link href="/teacher/courses">
                            <Button variant="outline">
                                <History className="mr-2 h-4 w-4" />
                                View Upload History
                                <ArrowRight className="ml-2 h-4 w-4" />
                            </Button>
                        </Link>
                    </div>

                    <div className="grid gap-6">
                        <ContentUpload onSuccess={() => console.log("Content uploaded!")} />

                        <div className="grid md:grid-cols-2 gap-6">
                            <div className="p-6 rounded-xl border bg-card space-y-3">
                                <h3 className="font-semibold text-lg">Upload Guidelines</h3>
                                <ul className="text-sm space-y-2 text-muted-foreground list-disc pl-4">
                                    <li>Supported formats: PDF, MP4, JPEG, PNG, MP3.</li>
                                    <li>Maximum file size: 50MB per upload.</li>
                                    <li>Include clear titles and descriptions for RAG search.</li>
                                    <li>Categorize your content to help students find it easily.</li>
                                </ul>
                            </div>

                            <div className="p-6 rounded-xl border bg-primary/5 border-primary/20 space-y-3">
                                <h3 className="font-semibold text-lg">AI Optimization</h3>
                                <p className="text-sm text-muted-foreground">
                                    Our system automatically processes your uploads to make them available in the
                                    AI Assistant. This allows students to ask questions directly about your materials.
                                </p>
                                <div className="flex items-center gap-2 text-xs font-medium text-primary">
                                    <span className="relative flex h-2 w-2">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                                        <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                                    </span>
                                    RAG Indexing Active
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </DashboardLayout>
        </ProtectedRoute>
    );
}
