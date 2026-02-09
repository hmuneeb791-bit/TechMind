"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Upload, X, FileUp, Link as LinkIcon, Loader2, CheckCircle2 } from "lucide-react";
import { contentApi } from "@/lib/api/content.api";
import { cn } from "@/lib/utils";

interface ContentUploadProps {
    onSuccess?: () => void;
}

export default function ContentUpload({ onSuccess }: ContentUploadProps) {
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState("");
    const [file, setFile] = useState<File | null>(null);
    const [uploadType, setUploadType] = useState<"file" | "url">("file");

    const [formData, setFormData] = useState({
        title: "",
        description: "",
        category: "",
        external_url: "",
    });

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (uploadType === "file" && !file) {
            setError("Please select a file to upload");
            return;
        }
        if (uploadType === "url" && !formData.external_url) {
            setError("Please provide an external URL");
            return;
        }

        setLoading(true);
        setError("");

        try {
            await contentApi.upload({
                title: formData.title,
                description: formData.description,
                content_type: uploadType === "file" ? file!.name.split(".").pop() || "file" : "link",
                category: formData.category,
                file: uploadType === "file" ? file || undefined : undefined,
                external_url: uploadType === "url" ? formData.external_url : undefined,
            });

            setSuccess(true);
            setTimeout(() => {
                setSuccess(false);
                setFormData({ title: "", description: "", category: "", external_url: "" });
                setFile(null);
                onSuccess?.();
            }, 2000);
        } catch (err: any) {
            setError(err.response?.data?.detail || "Failed to upload content");
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <Card className="border-green-500 bg-green-50 dark:bg-green-900/10">
                <CardContent className="flex flex-col items-center justify-center py-10 space-y-4">
                    <CheckCircle2 className="h-12 w-12 text-green-500" />
                    <h3 className="text-xl font-bold">Upload Successful!</h3>
                    <p className="text-sm text-green-600 dark:text-green-400">
                        Your learning material is now available in the library.
                    </p>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Upload Learning Material</CardTitle>
                <CardDescription>Share documents, videos, or external resources with your students</CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="flex gap-4 p-1 bg-muted rounded-lg w-fit">
                        <Button
                            type="button"
                            variant={uploadType === "file" ? "default" : "ghost"}
                            size="sm"
                            onClick={() => setUploadType("file")}
                        >
                            <FileUp className="h-4 w-4 mr-2" />
                            File Upload
                        </Button>
                        <Button
                            type="button"
                            variant={uploadType === "url" ? "default" : "ghost"}
                            size="sm"
                            onClick={() => setUploadType("url")}
                        >
                            <LinkIcon className="h-4 w-4 mr-2" />
                            Link / URL
                        </Button>
                    </div>

                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="title">Title</Label>
                            <Input
                                id="title"
                                placeholder="e.g., Introduction to Calculus"
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                required
                                disabled={loading}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="category">Category / Subject</Label>
                            <Input
                                id="category"
                                placeholder="e.g., Mathematics"
                                value={formData.category}
                                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                disabled={loading}
                            />
                        </div>

                        {uploadType === "file" ? (
                            <div className="space-y-2">
                                <Label>File</Label>
                                <div className={cn(
                                    "border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center gap-2 transition-colors",
                                    file ? "border-primary bg-primary/5" : "border-muted-foreground/20 hover:border-primary/50"
                                )}>
                                    <input
                                        type="file"
                                        className="hidden"
                                        id="file-upload"
                                        onChange={handleFileChange}
                                        disabled={loading}
                                    />
                                    {file ? (
                                        <div className="flex items-center gap-2">
                                            <CheckCircle2 className="h-5 w-5 text-green-500" />
                                            <span className="text-sm font-medium">{file.name}</span>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => setFile(null)}
                                                className="h-6 w-6"
                                            >
                                                <X className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    ) : (
                                        <label htmlFor="file-upload" className="flex flex-col items-center cursor-pointer">
                                            <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                                            <p className="text-sm font-medium">Click to select or drag and drop</p>
                                            <p className="text-xs text-muted-foreground mt-1">PDF, Video, Image, Audio</p>
                                        </label>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                <Label htmlFor="url">External URL</Label>
                                <Input
                                    id="url"
                                    placeholder="https://example.com/lecture-video"
                                    value={formData.external_url}
                                    onChange={(e) => setFormData({ ...formData, external_url: e.target.value })}
                                    required
                                    disabled={loading}
                                />
                            </div>
                        )}

                        <div className="space-y-2">
                            <Label htmlFor="description">Description (Optional)</Label>
                            <Textarea
                                id="description"
                                placeholder="Briefly describe what this material covers..."
                                className="resize-none"
                                rows={4}
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                disabled={loading}
                            />
                        </div>
                    </div>

                    {error && (
                        <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-md">
                            {error}
                        </div>
                    )}

                    <Button type="submit" className="w-full" disabled={loading}>
                        {loading ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Uploading Content...
                            </>
                        ) : (
                            "Upload and Publish"
                        )}
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}
