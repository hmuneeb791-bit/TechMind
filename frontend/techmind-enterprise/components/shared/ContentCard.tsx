"use client";

import { Content } from "@/types";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FileText, Video, ImageIcon, Link as LinkIcon, Download, Eye, BookOpen } from "lucide-react";
import { formatDate } from "@/lib/utils";

interface ContentCardProps {
    content: Content;
    onView?: (content: Content) => void;
    onDownload?: (content: Content) => void;
    onEnroll?: (content: Content) => void;
    isEnrolled?: boolean;
}

export default function ContentCard({
    content,
    onView,
    onDownload,
    onEnroll,
    isEnrolled = false
}: ContentCardProps) {
    const getIcon = (type: string) => {
        switch (type.toLowerCase()) {
            case "pdf": return <FileText className="h-8 w-8 text-red-500" />;
            case "video": return <Video className="h-8 w-8 text-blue-500" />;
            case "image": return <ImageIcon className="h-8 w-8 text-green-500" />;
            default: return <LinkIcon className="h-8 w-8 text-purple-500" />;
        }
    };

    return (
        <Card className="flex flex-col overflow-hidden hover:shadow-md transition-shadow group">
            <div className="h-32 bg-muted flex items-center justify-center relative border-b overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-t from-background/20 to-transparent group-hover:from-background/40 transition-colors" />
                {getIcon(content.content_type)}
                <div className="absolute top-2 right-2 flex flex-col gap-1">
                    <Badge variant="secondary" className="backdrop-blur-md bg-background/60">
                        {content.content_type.toUpperCase()}
                    </Badge>
                    {content.category && (
                        <Badge variant="outline" className="backdrop-blur-md bg-background/60">
                            {content.category}
                        </Badge>
                    )}
                </div>
            </div>

            <CardHeader className="p-4 flex-1">
                <CardTitle className="text-lg line-clamp-2 min-h-[3.5rem] group-hover:text-primary transition-colors">
                    {content.title}
                </CardTitle>
                <div className="flex items-center text-xs text-muted-foreground gap-2 pt-2">
                    <span>{formatDate(content.created_at)}</span>
                    <span>•</span>
                    <span>{content.download_count} views</span>
                </div>
            </CardHeader>

            <CardContent className="px-4 pb-4">
                <p className="text-sm text-muted-foreground line-clamp-3">
                    {content.description || "No description provided for this learning material."}
                </p>
            </CardContent>

            <CardFooter className="p-4 pt-0 flex gap-2">
                {onEnroll && !isEnrolled ? (
                    <Button onClick={() => onEnroll(content)} className="flex-1" variant="default">
                        <BookOpen className="h-4 w-4 mr-2" />
                        Enroll
                    </Button>
                ) : (
                    <>
                        <Button onClick={() => onView?.(content)} variant="outline" size="sm" className="flex-1">
                            <Eye className="h-4 w-4 mr-2" />
                            View
                        </Button>
                        <Button onClick={() => onDownload?.(content)} variant="ghost" size="sm" className="px-2">
                            <Download className="h-4 w-4" />
                        </Button>
                    </>
                )}
            </CardFooter>
        </Card>
    );
}
