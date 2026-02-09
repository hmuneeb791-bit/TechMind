import { motion } from "framer-motion";
import { Search, FileSearch, BookOpen, Cpu, CheckCircle2, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const agentIconMap: Record<string, any> = {
  Orchestrator: Cpu,
  "RAG Agent": FileSearch,
  "Research Agent": Search,
  "Summarizer Agent": BookOpen,
};

const statusConfig = {
  completed: { icon: CheckCircle2, class: "text-sage", barWidth: "w-full" },
  active: { icon: Loader2, class: "text-lavender animate-spin", barWidth: "w-2/3" },
  pending: { icon: Loader2, class: "text-muted-foreground", barWidth: "w-0" },
};

export function AgentThoughtFeed({ data }: { data?: any[] }) {
  const thoughts = data || [
    {
      agent: "Orchestrator",
      status: "pending" as const,
      message: "Waiting for query...",
      time: "0s",
    }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="bg-card rounded-xl p-6 border border-border/50 soft-shadow"
    >
      <h2 className="text-sm font-semibold mb-5 tracking-tight">Thought Process</h2>

      <div className="space-y-4">
        {thoughts.map((thought: any, i: number) => {
          const config = statusConfig[thought.status as keyof typeof statusConfig] || statusConfig.pending;
          const StatusIcon = config.icon;
          const Icon = agentIconMap[thought.agent] || Cpu;

          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + i * 0.15 }}
              className="flex gap-3"
            >
              <div className="flex flex-col items-center">
                <div className={cn(
                  "w-8 h-8 rounded-lg flex items-center justify-center",
                  thought.status === "completed" ? "bg-sage-light" :
                    thought.status === "active" ? "bg-lavender-light" : "bg-muted"
                )}>
                  <Icon className="w-4 h-4" />
                </div>
                {i < thoughts.length - 1 && <div className="w-px h-full bg-border mt-1" />}
              </div>
              <div className="flex-1 pb-4">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-semibold">{thought.agent}</span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] text-muted-foreground">{thought.time}</span>
                    <StatusIcon className={cn("w-3.5 h-3.5", config.class)} />
                  </div>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">{thought.message}</p>
                <div className="h-1 bg-muted rounded-full mt-2 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: thought.status === "completed" ? "100%" : thought.status === "active" ? "66%" : "0%" }}
                    transition={{ duration: 1, delay: 0.5 + i * 0.2 }}
                    className={cn(
                      "h-full rounded-full",
                      thought.status === "completed" ? "gradient-sage" : "gradient-lavender"
                    )}
                  />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
