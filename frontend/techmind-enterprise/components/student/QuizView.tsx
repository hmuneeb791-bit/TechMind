"use client";

import { useState } from "react";
import { Quiz, QuizQuestion, QuizSubmission } from "@/types";
import { Card, CardContent, CardHeader, CardTitle, CardFooter, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Brain, ChevronLeft, ChevronRight, CheckCircle2, Clock, Info } from "lucide-react";
import { cn } from "@/lib/utils";

interface QuizViewProps {
    quiz: Quiz;
    onSubmit: (submission: QuizSubmission) => void;
    isLoading?: boolean;
}

export default function QuizView({ quiz, onSubmit, isLoading = false }: QuizViewProps) {
    const [currentIdx, setCurrentIdx] = useState(0);
    const [answers, setAnswers] = useState<Record<number, number>>({});
    const [submitted, setSubmitted] = useState(false);

    const currentQuestion = quiz.questions[currentIdx];
    const progress = ((currentIdx + 1) / quiz.questions.length) * 100;

    const isComplete = Object.keys(answers).length === quiz.questions.length;

    const handleSelect = (optionIdx: number) => {
        setAnswers(prev => ({ ...prev, [currentIdx]: optionIdx }));
    };

    const handleNext = () => {
        if (currentIdx < quiz.questions.length - 1) {
            setCurrentIdx(currentIdx + 1);
        }
    };

    const handlePrev = () => {
        if (currentIdx > 0) {
            setCurrentIdx(currentIdx - 1);
        }
    };

    const handleSubmit = () => {
        const formattedAnswers = quiz.questions.map((q, idx) => ({
            question_id: q.id,
            selected_option: answers[idx]
        }));

        onSubmit({
            quiz_id: quiz.id,
            answers: formattedAnswers
        });
        setSubmitted(true);
    };

    return (
        <Card className="max-w-3xl mx-auto shadow-xl border-t-4 border-t-primary">
            <CardHeader className="border-b bg-muted/20">
                <div className="flex items-center justify-between mb-2">
                    <Badge variant="secondary" className="bg-primary/10 text-primary">
                        <Brain className="h-3 w-3 mr-1" /> AI Generated
                    </Badge>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium">
                        <Clock className="h-3 w-3" /> Duration: 15m
                    </div>
                </div>
                <CardTitle className="text-2xl">{quiz.title}</CardTitle>
                <CardDescription>
                    Question {currentIdx + 1} of {quiz.questions.length}
                </CardDescription>
                <Progress value={progress} className="h-2 mt-4" />
            </CardHeader>

            <CardContent className="py-8 px-8 min-h-[300px]">
                <div className="space-y-6">
                    <h3 className="text-xl font-semibold leading-snug">
                        {currentQuestion.text}
                    </h3>

                    <div className="grid gap-3">
                        {currentQuestion.options.map((option, idx) => (
                            <button
                                key={idx}
                                onClick={() => handleSelect(idx)}
                                className={cn(
                                    "flex items-center gap-4 w-full p-4 rounded-xl border text-left transition-all",
                                    answers[currentIdx] === idx
                                        ? "border-primary bg-primary/5 ring-1 ring-primary"
                                        : "hover:border-primary/50 hover:bg-muted/50"
                                )}
                            >
                                <div className={cn(
                                    "h-6 w-6 rounded-full border flex items-center justify-center text-xs font-bold shrink-0",
                                    answers[currentIdx] === idx ? "bg-primary border-primary text-white" : "border-muted-foreground/30"
                                )}>
                                    {String.fromCharCode(65 + idx)}
                                </div>
                                <span className="text-sm font-medium">{option}</span>
                            </button>
                        ))}
                    </div>
                </div>
            </CardContent>

            <CardFooter className="flex items-center justify-between p-6 border-t bg-muted/10">
                <div className="flex gap-2">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={handlePrev}
                        disabled={currentIdx === 0}
                    >
                        <ChevronLeft className="h-4 w-4 mr-2" /> Previous
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={handleNext}
                        disabled={currentIdx === quiz.questions.length - 1}
                    >
                        Next <ChevronRight className="h-4 w-4 ml-2" />
                    </Button>
                </div>

                {currentIdx === quiz.questions.length - 1 ? (
                    <Button
                        onClick={handleSubmit}
                        disabled={!isComplete || isLoading}
                        className="bg-green-600 hover:bg-green-700 text-white min-w-[120px]"
                    >
                        {isLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <CheckCircle2 className="h-4 w-4 mr-2" />}
                        Submit Quiz
                    </Button>
                ) : (
                    <div className="text-xs text-muted-foreground flex items-center gap-1 italic">
                        <Info className="h-3 w-3" /> Select an answer to proceed
                    </div>
                )}
            </CardFooter>
        </Card>
    );
}
