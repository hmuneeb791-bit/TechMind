import { motion } from "framer-motion";
import { FileText, Video, Headphones, Image } from "lucide-react";
import { cn } from "@/lib/utils";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

const typeConfig = {
  pdf: { icon: FileText, color: "bg-rose-light text-rose" },
  video: { icon: Video, color: "bg-lavender-light text-lavender" },
  audio: { icon: Headphones, color: "bg-sky-light text-sky" },
  image: { icon: Image, color: "bg-sage-light text-sage" },
};

export function MultimodalLibrary() {
  const { data: resources, isLoading } = useQuery({
    queryKey: ["content"],
    queryFn: async () => {
      const response = await api.get("/content/");
      return response.data.map((doc: any) => ({
        title: doc.filename,
        type: doc.content_type?.includes("pdf") ? ("pdf" as const) : ("video" as const),
        size: `${(doc.file_size / (1024 * 1024)).toFixed(1)} MB`,
        date: new Date(doc.uploaded_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })
      })).slice(0, 6);
    }
  });

  if (isLoading) return <div className="h-64 bg-muted animate-pulse rounded-xl" />;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5, duration: 0.4 }}
      className="bg-card rounded-xl p-6 border border-border/50 soft-shadow"
    >
      <h2 className="text-sm font-semibold mb-4 tracking-tight">Multimodal Library</h2>

      <div className="grid grid-cols-2 gap-3">
        {resources?.map((res: any, i: number) => {
          const config = typeConfig[res.type as keyof typeof typeConfig] || typeConfig.pdf;
          const Icon = config.icon;
          return (
            <motion.div
              key={res.title}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5 + i * 0.05 }}
              className="p-3 rounded-lg border border-border/50 hover:soft-shadow-md transition-all cursor-pointer group"
            >
              <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center mb-2", config.color)}>
                <Icon className="w-4 h-4" />
              </div>
              <p className="text-xs font-medium truncate group-hover:text-lavender transition-colors">{res.title}</p>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-[10px] text-muted-foreground">{res.size}</span>
                <span className="text-[10px] text-muted-foreground">•</span>
                <span className="text-[10px] text-muted-foreground">{res.date}</span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
