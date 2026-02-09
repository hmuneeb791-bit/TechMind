"use client";

import { useEffect, useState } from "react";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import DashboardLayout from "@/components/layout/DashboardLayout";
import ContentCard from "@/components/shared/ContentCard";
import { UserRole, Content } from "@/types";
import { contentApi } from "@/lib/api/content.api";
import { Input } from "@/components/ui/input";
import { Library, Search, Loader2, Filter } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function LibraryPage() {
    const [content, setContent] = useState<Content[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [activeTab, setActiveTab] = useState("all");

    useEffect(() => {
        fetchContent();
    }, []);

    const fetchContent = async () => {
        try {
            const data = await contentApi.getAll();
            setContent(data);
        } catch (error) {
            console.error("Failed to fetch library content:", error);
        } finally {
            setLoading(false);
        }
    };

    const filteredContent = content.filter((item) => {
        const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.category?.toLowerCase().includes(searchTerm.toLowerCase());

        if (activeTab === "all") return matchesSearch;
        return matchesSearch && item.content_type.toLowerCase() === activeTab;
    });

    return (
        <ProtectedRoute requiredRole={[UserRole.STUDENT, UserRole.TEACHER, UserRole.ADMIN]}>
            <DashboardLayout>
                <div className="space-y-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <h1 className="text-3xl font-bold flex items-center gap-2">
                                <Library className="h-8 w-8 text-primary" />
                                Resource Library
                            </h1>
                            <p className="text-muted-foreground">Access all learning materials and resources.</p>
                        </div>

                        <div className="relative w-full md:w-80">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search resources..."
                                className="pl-10"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>

                    <Tabs defaultValue="all" className="w-full" onValueChange={setActiveTab}>
                        <div className="flex items-center justify-between overflow-x-auto pb-2">
                            <TabsList>
                                <TabsTrigger value="all">All Items</TabsTrigger>
                                <TabsTrigger value="pdf">Documents</TabsTrigger>
                                <TabsTrigger value="video">Videos</TabsTrigger>
                                <TabsTrigger value="link">Links</TabsTrigger>
                            </TabsList>

                            <div className="hidden md:flex items-center gap-2 text-sm text-muted-foreground">
                                <Filter className="h-4 w-4" />
                                <span>{filteredContent.length} materials found</span>
                            </div>
                        </div>

                        <TabsContent value={activeTab} className="mt-6">
                            {loading ? (
                                <div className="flex flex-col items-center justify-center py-20">
                                    <Loader2 className="h-10 w-10 animate-spin text-primary" />
                                    <p className="mt-4 text-muted-foreground">Browsing library...</p>
                                </div>
                            ) : filteredContent.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed rounded-xl">
                                    <Library className="h-12 w-12 text-muted-foreground opacity-20" />
                                    <h3 className="mt-4 text-lg font-semibold">No materials found</h3>
                                    <p className="text-muted-foreground">Try adjusting your search or filters.</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                    {filteredContent.map((item) => (
                                        <ContentCard
                                            key={item.id}
                                            content={item}
                                            onView={() => window.open(item.external_url || `/api/content/${item.id}`, '_blank')}
                                            onDownload={() => contentApi.download(item.id)}
                                        />
                                    ))}
                                </div>
                            )}
                        </TabsContent>
                    </Tabs>
                </div>
            </DashboardLayout>
        </ProtectedRoute>
    );
}
