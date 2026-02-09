import { motion } from "framer-motion";
import { GraduationCap, UserCheck, UserX, Upload, TrendingUp, Loader2, FileText, CheckCircle2 } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { useState, useRef } from "react";
import { toast } from "sonner";


const growthData = [
  { week: "W1", avg: 45, top: 78 },
  { week: "W2", avg: 52, top: 82 },
  { week: "W3", avg: 58, top: 85 },
  { week: "W4", avg: 63, top: 88 },
  { week: "W5", avg: 67, top: 90 },
  { week: "W6", avg: 72, top: 92 },
  { week: "W7", avg: 75, top: 94 },
  { week: "W8", avg: 78, top: 95 },
];

const pendingStudents = [
  { name: "Sarah Chen", email: "sarah.c@university.edu", course: "ML 101", date: "2 hours ago" },
  { name: "James Wilson", email: "j.wilson@university.edu", course: "Data Science", date: "5 hours ago" },
  { name: "Maria Garcia", email: "m.garcia@university.edu", course: "ML 101", date: "1 day ago" },
  { name: "Tom Anderson", email: "t.anderson@university.edu", course: "Statistics", date: "2 days ago" },
];

export default function TeacherPortal() {
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();

  const { data: contents } = useQuery({
    queryKey: ["contents"],
    queryFn: async () => {
      const response = await api.get("/content/");
      return response.data;
    }
  });

  const uploadMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const response = await api.post("/content/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      return response.data;
    },
    onSuccess: () => {
      toast.success("Content uploaded successfully");
      queryClient.invalidateQueries({ queryKey: ["contents"] });
      setIsUploading(false);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || "Upload failed");
      setIsUploading(false);
    }
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("title", file.name.split(".")[0]);
      formData.append("content_type", file.name.split(".").pop() || "pdf");
      formData.append("category", "General");

      setIsUploading(true);
      uploadMutation.mutate(formData);
    }
  };

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-6xl">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-3 mb-1">
          <div className="w-9 h-9 rounded-lg gradient-sage flex items-center justify-center">
            <GraduationCap className="w-5 h-5 text-secondary-foreground" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Teacher Portal</h1>
            <p className="text-muted-foreground text-sm">Manage students, content, and analytics</p>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Growth Chart */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-2 bg-card rounded-xl p-6 border border-border/50 soft-shadow"
        >
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-sage" />
            <h2 className="text-sm font-semibold tracking-tight">Student Growth</h2>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={growthData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(214, 32%, 91%)" />
              <XAxis dataKey="week" tick={{ fontSize: 11 }} stroke="hsl(215, 16%, 47%)" />
              <YAxis tick={{ fontSize: 11 }} stroke="hsl(215, 16%, 47%)" />
              <Tooltip
                contentStyle={{
                  background: "white",
                  border: "1px solid hsl(214, 32%, 91%)",
                  borderRadius: "8px",
                  fontSize: "12px",
                  boxShadow: "0 4px 6px -1px rgba(0,0,0,0.04)",
                }}
              />
              <Line type="monotone" dataKey="avg" stroke="hsl(239, 84%, 67%)" strokeWidth={2} dot={false} name="Class Avg" />
              <Line type="monotone" dataKey="top" stroke="hsl(160, 84%, 39%)" strokeWidth={2} dot={false} name="Top 10%" />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Upload Zone */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-card rounded-xl p-6 border border-border/50 soft-shadow"
        >
          <h2 className="text-sm font-semibold mb-4 tracking-tight">Upload Content</h2>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
          />
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-border/60 rounded-xl p-8 flex flex-col items-center justify-center text-center glass-subtle hover:border-lavender/40 transition-colors cursor-pointer group relative"
          >
            {isUploading ? (
              <div className="flex flex-col items-center">
                <Loader2 className="w-8 h-8 text-lavender animate-spin mb-3" />
                <p className="text-xs font-medium">Uploading...</p>
              </div>
            ) : (
              <>
                <Upload className="w-8 h-8 text-muted-foreground group-hover:text-lavender transition-colors mb-3" />
                <p className="text-xs font-medium mb-1">Drag & drop files here</p>
                <p className="text-[10px] text-muted-foreground">PDF, DOCX, MP4, PPT up to 50MB</p>
              </>
            )}
          </div>
        </motion.div>
      </div>

      {/* Content List (Replacement for static pending students mock) */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-card rounded-xl border border-border/50 soft-shadow overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-border/30">
          <h2 className="text-sm font-semibold tracking-tight">Recent Content</h2>
        </div>
        <div className="divide-y divide-border/30">
          {contents?.map((content: any) => (
            <div key={content.id} className="px-6 py-3 flex items-center justify-between hover:bg-muted/20 transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-lavender-light flex items-center justify-center text-lavender">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-medium">{content.title}</p>
                  <p className="text-[10px] text-muted-foreground">{content.category} • {content.content_type.toUpperCase()}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-muted-foreground mr-2">
                  {new Date(content.created_at).toLocaleDateString()}
                </span>
                <CheckCircle2 className="w-4 h-4 text-sage" />
              </div>
            </div>
          ))}
          {contents?.length === 0 && (
            <div className="p-8 text-center text-muted-foreground text-sm">
              No content uploaded yet.
            </div>
          )}
        </div>
      </motion.div>

    </div>
  );
}
