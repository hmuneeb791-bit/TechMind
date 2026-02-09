"use client";

import { useEffect, useState } from "react";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import DashboardLayout from "@/components/layout/DashboardLayout";
import ContentCard from "@/components/shared/ContentCard";
import { UserRole, Content } from "@/types";
import { contentApi } from "@/lib/api/content.api";
import { BookOpen, Plus, Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog";

export default function TeacherCoursesPage() {
    const [content, setContent] = useState<Content[]>([]);
    const [loading, setLoading] = useState(true);
    const [deleteId, setDeleteId] = useState<number | null>(null);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        fetchContent();
    }, []);

    const fetchContent = async () => {
        try {
            const data = await contentApi.getAll();
            // In a real app, we'd filter by teacher_id, but here we show all for simplicity
            setContent(data);
        } catch (error) {
            console.error("Failed to fetch teacher content:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!deleteId) return;
        setDeleting(true);
        try {
            await contentApi.delete(deleteId);
            setContent(content.filter(c => c.id !== deleteId));
            setDeleteId(null);
        } catch (error) {
            console.error("Delete failed:", error);
        } finally {
            setDeleting(false);
        }
    };

    return (
        <ProtectedRoute requiredRole={[UserRole.TEACHER, UserRole.ADMIN]}>
            <DashboardLayout>
                <div className="space-y-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <h1 className="text-3xl font-bold flex items-center gap-2">
                                <BookOpen className="h-8 w-8 text-primary" />
                                Manage Materials
                            </h1>
                            <p className="text-muted-foreground">Review, edit, or remove your published learning materials.</p>
                        </div>

                        <Link href="/teacher/upload">
                            <Button>
                                <Plus className="mr-2 h-4 w-4" />
                                New Material
                            </Button>
                        </Link>
                    </div>

                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-20">
                            <Loader2 className="h-10 w-10 animate-spin text-primary" />
                            <p className="mt-4 text-muted-foreground">Loading your materials...</p>
                        </div>
                    ) : content.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-24 border-2 border-dashed rounded-xl space-y-4">
                            <div className="bg-primary/5 p-4 rounded-full">
                                <BookOpen className="h-12 w-12 text-primary opacity-40" />
                            </div>
                            <div className="text-center">
                                <h3 className="text-xl font-bold">No materials published yet</h3>
                                <p className="text-muted-foreground mt-1">Start by uploading your first learning resource.</p>
                            </div>
                            <Link href="/teacher/upload">
                                <Button variant="outline">Get Started</Button>
                            </Link>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {content.map((item) => (
                                <div key={item.id} className="relative group">
                                    <ContentCard
                                        content={item}
                                        onView={() => window.open(item.external_url || `/api/content/${item.id}`, '_blank')}
                                        onDownload={() => contentApi.download(item.id)}
                                    />
                                    <Button
                                        variant="destructive"
                                        size="icon"
                                        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8"
                                        onClick={() => setDeleteId(item.id)}
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <Dialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Delete Material?</DialogTitle>
                            <DialogDescription>
                                This action cannot be undone. This material will be removed from the library and
                                AI Assistant context for all students.
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter className="mt-4">
                            <Button variant="ghost" onClick={() => setDeleteId(null)} disabled={deleting}>
                                Cancel
                            </Button>
                            <Button variant="destructive" onClick={handleDelete} disabled={deleting}>
                                {deleting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                                Delete Permanently
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </DashboardLayout>
        </ProtectedRoute>
    );
}
