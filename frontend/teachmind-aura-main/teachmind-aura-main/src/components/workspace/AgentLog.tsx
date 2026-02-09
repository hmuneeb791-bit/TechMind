import { motion } from "framer-motion";

const agentColors: Record<string, string> = {
  ORCH: "text-lavender",
  RAG: "text-sky",
  RSRCH: "text-sage",
  A2A: "text-amber",
  SUMM: "text-rose",
};

export function AgentLog({ logs }: { logs?: any[] }) {
  const displayLogs = logs || [
    { time: new Date().toLocaleTimeString(), agent: "SYS", message: "Ready for analysis." }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
      className="bg-card rounded-xl border border-border/50 soft-shadow overflow-hidden"
    >
      <div className="px-4 py-3 border-b border-border/30 flex items-center gap-2">
        <div className="flex gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-rose/60" />
          <div className="w-2.5 h-2.5 rounded-full bg-amber/60" />
          <div className="w-2.5 h-2.5 rounded-full bg-sage/60" />
        </div>
        <span className="text-[10px] font-medium text-muted-foreground ml-1">Agent Log — Live</span>
      </div>

      <div className="p-4 h-[420px] overflow-y-auto custom-scrollbar font-code text-[11px] leading-relaxed space-y-1">
        {displayLogs.map((log, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 + i * 0.08 }}
            className="flex gap-2"
          >
            <span className="text-muted-foreground/50 select-none">{log.time}</span>
            <span className={`font-semibold ${agentColors[log.agent] || "text-foreground"}`}>
              [{log.agent}]
            </span>
            <span className="text-foreground/80">{log.message}</span>
          </motion.div>
        ))}
        <div className="flex items-center gap-1 mt-2">
          <span className="text-muted-foreground/50">{new Date().toLocaleTimeString()}</span>
          <span className="inline-block w-1.5 h-4 bg-lavender/60 animate-pulse" />
        </div>
      </div>
    </motion.div>
  );
}
