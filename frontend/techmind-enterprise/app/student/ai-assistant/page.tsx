"use client";

import ProtectedRoute from "@/components/auth/ProtectedRoute";
import DashboardLayout from "@/components/layout/DashboardLayout";
import AIAssistant from "@/components/student/AIAssistant";
import { UserRole } from "@/types";
import { Sparkles, Info } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function AIAssistantPage() {
    return (
        <ProtectedRoute requiredRole={[UserRole.STUDENT]}>
            <DashboardLayout>
                <div className="max-w-4xl mx-auto space-y-6">
                    <div className="flex flex-col gap-2">
                        <h1 className="text-3xl font-bold flex items-center gap-2">
                            <Sparkles className="h-8 w-8 text-primary" />
                            AI Learning Path
                        </h1>
                        <p className="text-muted-foreground">
                            Your personalized AI assistant powered by repository RAG and advanced LLMs.
                        </p>
                    </div>

                    <div className="grid gap-6 lg:grid-cols-[1fr,300px]">
                        <AIAssistant />

                        <div className="space-y-6">
                            <div className="p-4 rounded-xl border bg-card/50 space-y-4">
                                <h3 className="font-semibold flex items-center gap-2">
                                    <Info className="h-4 w-4 text-blue-500" />
                                    How to use
                                </h3>
                                <ul className="text-sm space-y-3 text-muted-foreground">
                                    <li className="flex gap-2">
                                        <span className="h-5 w-5 rounded-full bg-primary/10 text-primary flex-shrink-0 flex items-center justify-center text-[10px] font-bold">1</span>
                                        Ask questions about your courses or uploaded materials.
                                    </li>
                                    <li className="flex gap-2">
                                        <span className="h-5 w-5 rounded-full bg-primary/10 text-primary flex-shrink-0 flex items-center justify-center text-[10px] font-bold">2</span>
                                        Request summaries of long documents or video transcripts.
                                    </li>
                                    <li className="flex gap-2">
                                        <span className="h-5 w-5 rounded-full bg-primary/10 text-primary flex-shrink-0 flex items-center justify-center text-[10px] font-bold">3</span>
                                        Get help with complex assignments or quiz preparation.
                                    </li>
                                </ul>
                            </div>

                            <div className="p-4 rounded-xl border bg-gradient-to-br from-primary/5 to-indigo-500/5 space-y-2">
                                <h3 className="font-semibold">Current Context</h3>
                                <p className="text-xs text-muted-foreground">
                                    The assistant currently has access to all public materials in the TeachMind library.
                                </p>
                                <div className="flex flex-wrap gap-2 pt-2">
                                    <span className="px-2 py-1 rounded-md bg-background text-[10px] font-medium border">Mathematics</span>
                                    <span className="px-2 py-1 rounded-md bg-background text-[10px] font-medium border">Physics</span>
                                    <span className="px-2 py-1 rounded-md bg-background text-[10px] font-medium border">General Science</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </DashboardLayout>
        </ProtectedRoute>
    );
}
