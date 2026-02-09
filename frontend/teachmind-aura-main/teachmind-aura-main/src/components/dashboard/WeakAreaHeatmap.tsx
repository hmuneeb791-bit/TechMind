import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

const topics = ["Basics", "Intermediate", "Advanced", "Applied"];

function getHeatColor(value: number): string {
  if (value >= 0.8) return "bg-sage-light";
  if (value >= 0.6) return "bg-sky-light";
  if (value >= 0.4) return "bg-amber-light";
  return "bg-rose-light";
}

function getHeatOpacity(value: number): string {
  if (value >= 0.8) return "opacity-90";
  if (value >= 0.6) return "opacity-80";
  return "opacity-100";
}

export function WeakAreaHeatmap() {
  const { data: dashboardData, isLoading } = useQuery({
    queryKey: ["dashboard"],
    queryFn: async () => {
      const response = await api.get("/analytics/dashboard");
      return response.data;
    }
  });

  const subjects = dashboardData?.subjects || ["Linear Algebra", "Calculus", "Probability", "Statistics", "Programming"];
  const heatmapData = dashboardData?.heatmap || [
    [0.9, 0.7, 0.3, 0.5],
    [0.6, 0.4, 0.2, 0.3],
    [0.8, 0.6, 0.5, 0.7],
    [0.5, 0.3, 0.4, 0.6],
    [0.9, 0.8, 0.7, 0.9],
  ];

  if (isLoading) return <div className="h-80 bg-muted/30 animate-pulse rounded-xl" />;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4, duration: 0.4 }}
      className="bg-card rounded-xl p-6 border border-border/50 soft-shadow"
    >
      <h2 className="text-sm font-semibold mb-4 tracking-tight">Weak Areas</h2>
      <p className="text-xs text-muted-foreground mb-4">Identifying topics that need more attention</p>

      <div className="space-y-1.5">
        {/* Header */}
        <div className="flex items-center gap-1.5">
          <div className="w-24" />
          {topics.map((t) => (
            <div key={t} className="flex-1 text-[10px] font-medium text-muted-foreground text-center">{t}</div>
          ))}
        </div>

        {/* Rows */}
        {subjects.map((subject: string, si: number) => (
          <div key={subject} className="flex items-center gap-1.5">
            <div className="w-24 text-xs font-medium text-muted-foreground truncate">{subject}</div>
            {heatmapData[si]?.map((value: number, ti: number) => (
              <div
                key={ti}
                className={cn(
                  "flex-1 h-8 rounded-md flex items-center justify-center text-[10px] font-medium transition-all hover:scale-105 cursor-default",
                  getHeatColor(value),
                  getHeatOpacity(value)
                )}
              >
                {Math.round(value * 100)}%
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 mt-4 pt-3 border-t border-border/30">
        {[
          { label: "Strong", color: "bg-sage-light" },
          { label: "Good", color: "bg-sky-light" },
          { label: "Needs Work", color: "bg-amber-light" },
          { label: "Weak", color: "bg-rose-light" },
        ].map((item) => (
          <div key={item.label} className="flex items-center gap-1.5">
            <div className={cn("w-3 h-3 rounded-sm", item.color)} />
            <span className="text-[10px] text-muted-foreground">{item.label}</span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
