"use client";

import { useEffect, useState } from "react";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import DashboardLayout from "@/components/layout/DashboardLayout";
import QuizView from "@/components/student/QuizView";
import { UserRole, Quiz, QuizSubmission } from "@/types";
import { quizApi } from "@/lib/api/quiz.api";
import { Brain, Loader2, Trophy, ArrowRight, RefreshCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";

export default function StudentQuizzesPage() {
    const [quizzes, setQuizzes] = useState<Quiz[]>([]);
    const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [result, setResult] = useState<any>(null);

    useEffect(() => {
        fetchQuizzes();
    }, []);

    const fetchQuizzes = async () => {
        try {
            // In real scenario we'd get "available" quizzes
            const data = await quizApi.getHistory(); // Reusing for now
            setQuizzes(data);
        } catch (error) {
            console.error("Failed to fetch quizzes:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleQuizSubmit = async (submission: QuizSubmission) => {
        setSubmitting(true);
        try {
            const response = await quizApi.submit(submission);
            setResult(response);
        } catch (error) {
            console.error("Failed to submit quiz:", error);
        } finally {
            setSubmitting(false);
        }
    };

    if (activeQuiz) {
        if (result) {
            return (
                <ProtectedRoute requiredRole={[UserRole.STUDENT]}>
                    <DashboardLayout>
                        <div className="max-w-2xl mx-auto py-10 text-center space-y-8">
                            <div className="space-y-4">
                                <div className="inline-flex items-center justify-center p-4 bg-green-100 rounded-full text-green-600 mb-4 ring-8 ring-green-50">
                                    <Trophy className="h-12 w-12" />
                                </div>
                                <h1 className="text-4xl font-black">Quiz Completed!</h1>
                                <p className="text-muted-foreground text-lg">Excellent effort. Here are your results.</p>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <Card className="border-green-200">
                                    <CardContent className="pt-6">
                                        <p className="text-sm font-medium text-muted-foreground uppercase tracking-widest">Your Score</p>
                                        <p className="text-4xl font-black text-green-600">{result.score}%</p>
                                    </CardContent>
                                </Card>
                                <Card>
                                    <CardContent className="pt-6">
                                        <p className="text-sm font-medium text-muted-foreground uppercase tracking-widest">Correct</p>
                                        <p className="text-4xl font-black">{Math.round((result.score / 100) * 5)}/5</p>
                                    </CardContent>
                                </Card>
                            </div>

                            <div className="flex flex-col gap-3">
                                <Button onClick={() => { setActiveQuiz(null); setResult(null); }} size="lg">
                                    Return to Assessments
                                    <ArrowRight className="ml-2 h-4 w-4" />
                                </Button>
                                <Button variant="ghost" className="text-muted-foreground">
                                    <RefreshCcw className="mr-2 h-4 w-4" />
                                    Review Answers
                                </Button>
                            </div>
                        </div>
                    </DashboardLayout>
                </ProtectedRoute>
            );
        }

        return (
            <ProtectedRoute requiredRole={[UserRole.STUDENT]}>
                <DashboardLayout>
                    <div className="max-w-4xl mx-auto">
                        <Button variant="ghost" onClick={() => setActiveQuiz(null)} className="mb-6">
                            <ArrowRight className="rotate-180 mr-2 h-4 w-4" /> Back to Library
                        </Button>
                        <QuizView quiz={activeQuiz} onSubmit={handleQuizSubmit} isLoading={submitting} />
                    </div>
                </DashboardLayout>
            </ProtectedRoute>
        );
    }

    return (
        <ProtectedRoute requiredRole={[UserRole.STUDENT]}>
            <DashboardLayout>
                <div className="space-y-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold flex items-center gap-2">
                                <Brain className="h-8 w-8 text-primary" />
                                Quizzes & Assessments
                            </h1>
                            <p className="text-muted-foreground">Test your knowledge with AI-generated challenges.</p>
                        </div>
                    </div>

                    {loading ? (
                        <div className="flex justify-center py-20">
                            <Loader2 className="h-10 w-10 animate-spin text-primary" />
                        </div>
                    ) : quizzes.length === 0 ? (
                        <Card className="border-dashed border-2">
                            <CardContent className="flex flex-col items-center justify-center py-20 text-center">
                                <Brain className="h-12 w-12 text-muted-foreground opacity-20 mb-4" />
                                <h3 className="text-xl font-semibold">No quizzes currently available</h3>
                                <p className="text-muted-foreground mt-2">Check back later or ask your teacher to generate one!</p>
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {quizzes.map((quiz) => (
                                <Card key={quiz.id} className="hover:border-primary transition-colors cursor-pointer group" onClick={() => setActiveQuiz(quiz)}>
                                    <CardHeader>
                                        <div className="flex justify-between items-start">
                                            <Badge variant="secondary">AI GENERATED</Badge>
                                            <div className="bg-primary/5 p-2 rounded group-hover:bg-primary/10 transition-colors">
                                                <Play className="h-4 w-4 text-primary" />
                                            </div>
                                        </div>
                                        <CardTitle className="text-lg mt-4">{quiz.title}</CardTitle>
                                        <CardDescription className="line-clamp-1">{quiz.content_title || "General Lesson"}</CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                                            <span>{quiz.questions.length} Questions</span>
                                            <span>•</span>
                                            <span className="capitalize">{quiz.difficulty || "medium"}</span>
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
