import { motion } from "framer-motion";
import { TrendingUp, Clock, BookOpen } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

export function StatsOverview() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ["stats"],
    queryFn: async () => {
      const response = await api.get("/analytics/stats");
      return response.data;
    }
  });

  const statsCards = [
    {
      label: "Total Progress",
      value: stats?.total_progress ? `${stats.total_progress}%` : "0%",
      trend: "+12%",
      icon: TrendingUp,
    },
    {
      label: "Hours Spent",
      value: stats?.hours_spent?.toString() || "0",
      trend: "+2.4h",
      icon: Clock,
    },
    {
      label: "Active Courses",
      value: stats?.active_courses?.toString() || "0",
      trend: "0",
      icon: BookOpen,
    },
  ];

  if (isLoading) return <div className="grid grid-cols-1 md:grid-cols-3 gap-4 h-28 bg-muted/30 animate-pulse rounded-xl" />;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {statsCards.map((stat, i) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 * i, duration: 0.4 }}
          className="bg-card rounded-xl p-5 border border-border/50 soft-shadow flex items-start justify-between group hover:soft-shadow-md transition-shadow"
        >
          <div>
            <p className="text-xs font-medium text-muted-foreground mb-1">
              {stat.label}
            </p>
            <h3 className="text-2xl font-bold tracking-tight mb-1 group-hover:text-lavender transition-colors">
              {stat.value}
            </h3>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-semibold text-sage flex items-center gap-0.5">
                {stat.trend}
              </span>
              <span className="text-[10px] text-muted-foreground">vs last week</span>
            </div>
          </div>
          <div className="p-2.5 rounded-lg bg-muted text-muted-foreground group-hover:bg-lavender-light group-hover:text-lavender transition-colors">
            <stat.icon className="w-5 h-5" />
          </div>
        </motion.div>
      ))}
    </div>
  );
}
