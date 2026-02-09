"use client";

import { useEffect, useState } from "react";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { UserRole, Content, Quiz } from "@/types";
import { quizApi } from "@/lib/api/quiz.api";
import { contentApi } from "@/lib/api/content.api";
import {
    FileText,
    Plus,
    Loader2,
    BrainCircuit,
    History,
    ChevronRight,
    Target,
    Sparkles,
    Play
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

export default function TeacherQuizzesPage() {
    const [quizzes, setQuizzes] = useState<Quiz[]>([]);
    const [content, setContent] = useState<Content[]>([]);
    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);
    const [showGenDialog, setShowGenDialog] = useState(false);

    const [genParams, setGenParams] = useState({
        content_id: "",
        num_questions: 5,
        difficulty: "medium"
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [allQuizzes, allContent] = await Promise.all([
                quizApi.getHistory(),
                contentApi.getAll()
            ]);
            setQuizzes(allQuizzes);
            setContent(allContent);
        } catch (error) {
            console.error("Failed to fetch quiz data:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleGenerate = async () => {
        if (!genParams.content_id) return;
        setGenerating(true);
        try {
            const newQuiz = await quizApi.generate({
                content_id: parseInt(genParams.content_id),
                num_questions: genParams.num_questions
            });
            setQuizzes([newQuiz, ...quizzes]);
            setShowGenDialog(false);
            alert("AI Quiz generated successfully!");
        } catch (error) {
            console.error("Generation failed:", error);
            alert("Failed to generate quiz. Check backend logs.");
        } finally {
            setGenerating(false);
        }
    };

    return (
        <ProtectedRoute requiredRole={[UserRole.TEACHER, UserRole.ADMIN]}>
            <DashboardLayout>
                <div className="space-y-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <h1 className="text-3xl font-bold flex items-center gap-2">
                                <BrainCircuit className="h-8 w-8 text-primary" />
                                Assessment Hub
                            </h1>
                            <p className="text-muted-foreground">Create AI-powered quizzes or manage existing assessments.</p>
                        </div>

                        <Button onClick={() => setShowGenDialog(true)}>
                            <Sparkles className="mr-2 h-4 w-4" />
                            Generate AI Quiz
                        </Button>
                    </div>

                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        <Card>
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-medium">Total Quizzes</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{quizzes.length}</div>
                                <p className="text-xs text-muted-foreground">Active in library</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-medium">Avg. Student Score</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">78%</div>
                                <p className="text-xs text-muted-foreground">Platform average</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-medium">Participation</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">142</div>
                                <p className="text-xs text-muted-foreground">Unique student attempts</p>
                            </CardContent>
                        </Card>
                    </div>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <History className="h-5 w-5" />
                                Generated Quizzes
                            </CardTitle>
                            <CardDescription>Recently created AI assessments and their sources.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {loading ? (
                                <div className="flex justify-center py-10">
                                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                                </div>
                            ) : quizzes.length === 0 ? (
                                <div className="text-center py-10 border-2 border-dashed rounded-xl">
                                    <p className="text-muted-foreground">No quizzes generated yet. Start by selecting a lesson.</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {quizzes.map((quiz) => (
                                        <div key={quiz.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/30 transition-colors">
                                            <div className="flex items-center gap-4">
                                                <div className="p-2 bg-primary/10 rounded-lg text-primary">
                                                    <FileText className="h-5 w-5" />
                                                </div>
                                                <div>
                                                    <p className="font-semibold">{quiz.title}</p>
                                                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                                        <span>{quiz.questions.length} Questions</span>
                                                        <span>•</span>
                                                        <span>Source: {quiz.content_title || "Repository"}</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Badge variant="outline" className="capitalize">{quiz.difficulty || "Medium"}</Badge>
                                                <Button variant="ghost" size="icon">
                                                    <ChevronRight className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                <Dialog open={showGenDialog} onOpenChange={setShowGenDialog}>
                    <DialogContent className="sm:max-w-[500px]">
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                                <Sparkles className="h-5 w-5 text-primary" />
                                AI Quiz Generator
                            </DialogTitle>
                            <DialogDescription>
                                Select a learning material and our AI will automatically generate
                                multiple-choice questions based on its content.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <div className="space-y-2">
                                <Label>Source Content</Label>
                                <select
                                    className="w-full flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                                    value={genParams.content_id}
                                    onChange={(e) => setGenParams({ ...genParams, content_id: e.target.value })}
                                >
                                    <option value="">Select a document/video...</option>
                                    {content.map(c => (
                                        <option key={c.id} value={c.id}>{c.title}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Questions count</Label>
                                    <Input
                                        type="number"
                                        min={3}
                                        max={20}
                                        value={genParams.num_questions}
                                        onChange={(e) => setGenParams({ ...genParams, num_questions: parseInt(e.target.value) })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Difficulty</Label>
                                    <select
                                        className="w-full flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                                        value={genParams.difficulty}
                                        onChange={(e) => setGenParams({ ...genParams, difficulty: e.target.value })}
                                    >
                                        <option value="easy">Easy</option>
                                        <option value="medium">Medium</option>
                                        <option value="hard">Hard</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                        <DialogFooter>
                            <Button variant="ghost" onClick={() => setShowGenDialog(false)}>Cancel</Button>
                            <Button onClick={handleGenerate} disabled={generating || !genParams.content_id}>
                                {generating ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Analyzing Content...
                                    </>
                                ) : "Generate Quiz"}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </DashboardLayout>
        </ProtectedRoute>
    );
}
