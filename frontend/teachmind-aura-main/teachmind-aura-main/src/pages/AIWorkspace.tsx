import { useState } from "react";
import { motion } from "framer-motion";
import { AgentThoughtFeed } from "@/components/workspace/AgentThoughtFeed";
import { AgentLog } from "@/components/workspace/AgentLog";
import { BrainCircuit, Play, RotateCcw, Loader2 } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import api from "@/lib/api";

export default function AIWorkspace() {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<any>(null);

  const mutation = useMutation({
    mutationFn: async (q: string) => {
      const response = await api.post("/agent/query", { query: q });
      return response.data;
    },
    onSuccess: (data) => {
      setResult(data);
    }
  });

  const handleRun = () => {
    if (query.trim()) {
      mutation.mutate(query);
    }
  };

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-6xl">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center gap-3 mb-1">
          <div className="w-9 h-9 rounded-lg gradient-lavender flex items-center justify-center">
            <BrainCircuit className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Agentic AI Workspace</h1>
            <p className="text-muted-foreground text-sm">Watch the multi-agent system solve your queries</p>
          </div>
        </div>
      </motion.div>

      {/* Query bar */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-card rounded-xl p-4 border border-border/50 soft-shadow"
      >
        <div className="flex items-center gap-3">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ask a complex question for multi-agent analysis..."
            className="flex-1 text-sm bg-transparent outline-none placeholder:text-muted-foreground/50"
          />
          <button
            onClick={handleRun}
            disabled={mutation.isPending}
            className="px-4 py-2 rounded-lg gradient-lavender text-primary-foreground text-sm font-medium flex items-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {mutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
            Run
          </button>
          <button
            onClick={() => { setQuery(""); setResult(null); }}
            className="p-2 rounded-lg border border-border/50 text-muted-foreground hover:bg-muted/50 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </motion.div>

      {/* Agent feeds */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <AgentThoughtFeed data={result?.thoughts} />
        </div>
        <div>
          <AgentLog logs={result?.logs} />
        </div>
      </div>
    </div>
  );
}
