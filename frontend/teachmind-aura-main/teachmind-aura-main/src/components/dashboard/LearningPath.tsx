import { motion } from "framer-motion";
import { CheckCircle2, Circle, PlayCircle, Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

const statusConfig = {
  completed: { icon: CheckCircle2, dotClass: "bg-sage", lineClass: "bg-sage" },
  current: { icon: PlayCircle, dotClass: "gradient-lavender pulse-lavender", lineClass: "bg-border" },
  upcoming: { icon: Circle, dotClass: "bg-muted", lineClass: "bg-border" },
  locked: { icon: Lock, dotClass: "bg-muted", lineClass: "bg-border" },
};

export function LearningPath() {
  const { data: pathItems, isLoading } = useQuery({
    queryKey: ["progress"],
    queryFn: async () => {
      const response = await api.get("/analytics/progress");
      return response.data.map((item: any) => ({
        title: item.title,
        status: item.status as keyof typeof statusConfig,
        week: item.week
      }));
    }
  });

  if (isLoading) return <div className="h-40 bg-muted/30 animate-pulse rounded-xl" />;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.4 }}
      className="bg-card rounded-xl p-6 border border-border/50 soft-shadow"
    >
      <h2 className="text-sm font-semibold mb-6 tracking-tight">Learning Path</h2>

      <div className="flex items-start gap-0 overflow-x-auto pb-2 custom-scrollbar">
        {pathItems?.map((item: any, i: number) => {
          const config = statusConfig[item.status as keyof typeof statusConfig] || statusConfig.upcoming;
          const Icon = config.icon;
          const isLast = i === pathItems.length - 1;

          return (
            <div key={item.title} className="flex items-start flex-shrink-0">
              <div className="flex flex-col items-center">
                <div
                  className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center",
                    config.dotClass,
                    item.status === "completed" || item.status === "current"
                      ? "text-primary-foreground"
                      : "text-muted-foreground"
                  )}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <p className={cn(
                  "text-xs font-medium mt-2 text-center w-24",
                  item.status === "current" ? "text-lavender" :
                    item.status === "completed" ? "text-foreground" : "text-muted-foreground"
                )}>
                  {item.title}
                </p>
                <p className="text-[10px] text-muted-foreground mt-0.5">{item.week}</p>
              </div>
              {!isLast && (
                <div className={cn("h-0.5 w-16 mt-5 rounded-full", config.lineClass)} />
              )}
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
