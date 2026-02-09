import { useState } from "react";
import { Send, Sparkles, FileText, Image, Mic, X, ToggleLeft, ToggleRight, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useMutation } from "@tanstack/react-query";
import api from "@/lib/api";


const contextOptions = ["Current Page", "My Notes", "Course Materials", "All Documents"];

const sampleMessages = [
  { role: "assistant" as const, text: "Hi! I'm TeachMind, your AI learning assistant. How can I help you today?" },
  { role: "user" as const, text: "Can you explain the key concepts from Chapter 3?" },
  { role: "assistant" as const, text: "Of course! Chapter 3 covers three main concepts:\n\n1. **Neural Networks** — The foundational architecture\n2. **Backpropagation** — How networks learn\n3. **Gradient Descent** — Optimization technique\n\nWould you like me to elaborate on any of these?" },
];

export function AIAssistant() {
  const [open, setOpen] = useState(true);
  const [contextEnabled, setContextEnabled] = useState(true);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([...sampleMessages]);

  const mutation = useMutation({
    mutationFn: async (query: string) => {
      const response = await api.post("/agent/query", {
        query,
        force_agent: contextEnabled ? "rag" : "general"
      });
      return response.data;
    },
    onSuccess: (data) => {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: data.response }
      ]);
    },
    onError: (error: any) => {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: `Error: ${error.response?.data?.detail || "Could not connect to AI assistant."}` }
      ]);
    }
  });

  const handleSend = () => {
    if (!message.trim() || mutation.isPending) return;

    const userMessage = message.trim();
    setMessages((prev) => [...prev, { role: "user", text: userMessage }]);
    setMessage("");

    mutation.mutate(userMessage);
  };


  if (!open) {
    return (
      <motion.button
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full gradient-lavender flex items-center justify-center soft-shadow-lg pulse-lavender"
      >
        <Sparkles className="w-6 h-6 text-primary-foreground" />
      </motion.button>
    );
  }

  return (
    <motion.aside
      initial={{ x: 100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 100, opacity: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="w-80 h-screen sticky top-0 z-30 flex flex-col glass border-l border-border/50"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 h-16 border-b border-border/30">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg gradient-lavender flex items-center justify-center pulse-lavender">
            <Sparkles className="w-3.5 h-3.5 text-primary-foreground" />
          </div>
          <span className="font-semibold text-sm tracking-tight">Ask TeachMind</span>
        </div>
        <button onClick={() => setOpen(false)} className="p-1.5 rounded-md hover:bg-muted/50 text-muted-foreground">
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Context Toggle */}
      <div className="px-4 py-3 border-b border-border/30">
        <button
          onClick={() => setContextEnabled(!contextEnabled)}
          className="flex items-center gap-2 text-xs font-medium text-muted-foreground"
        >
          {contextEnabled ? (
            <ToggleRight className="w-5 h-5 text-lavender" />
          ) : (
            <ToggleLeft className="w-5 h-5" />
          )}
          Context-Aware Mode
        </button>
        <AnimatePresence>
          {contextEnabled && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="flex flex-wrap gap-1.5 mt-2 overflow-hidden"
            >
              {contextOptions.map((opt) => (
                <span
                  key={opt}
                  className="px-2 py-1 rounded-full text-[10px] font-medium bg-lavender-light text-lavender cursor-pointer hover:bg-lavender/10 transition-colors"
                >
                  {opt}
                </span>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-4">
        {messages.map((msg, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className={cn(
              "text-sm leading-relaxed",
              msg.role === "user" ? "ml-6" : "mr-2"
            )}
          >
            {msg.role === "assistant" && (
              <div className="flex items-center gap-1.5 mb-1">
                <Sparkles className="w-3 h-3 text-lavender" />
                <span className="text-[10px] font-semibold text-lavender">TeachMind</span>
              </div>
            )}
            <div
              className={cn(
                "px-3 py-2.5 rounded-xl",
                msg.role === "user"
                  ? "bg-lavender text-primary-foreground rounded-br-sm"
                  : "bg-card soft-shadow border border-border/50 rounded-bl-sm"
              )}
            >
              <p className="whitespace-pre-line">{msg.text}</p>
            </div>
          </motion.div>
        ))}
        {mutation.isPending && (
          <div className="flex items-center gap-2 text-muted-foreground text-xs p-2">
            <Loader2 className="w-3 h-3 animate-spin" />
            Thinking...
          </div>
        )}
      </div>


      {/* Input */}
      <div className="p-3 border-t border-border/30">
        <div className="flex items-center gap-2 p-2 rounded-xl bg-card border border-border/50 soft-shadow">
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="Ask anything..."
            className="flex-1 text-sm bg-transparent outline-none placeholder:text-muted-foreground/50 px-1"
            disabled={mutation.isPending}
          />
          <div className="flex items-center gap-1">
            <button className="p-1.5 rounded-md hover:bg-muted/50 text-muted-foreground">
              <FileText className="w-3.5 h-3.5" />
            </button>
            <button className="p-1.5 rounded-md hover:bg-muted/50 text-muted-foreground">
              <Image className="w-3.5 h-3.5" />
            </button>
            <button className="p-1.5 rounded-md hover:bg-muted/50 text-muted-foreground">
              <Mic className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleSend}
              disabled={mutation.isPending}
              className="p-1.5 rounded-lg gradient-lavender text-primary-foreground disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>

        </div>
      </div>
    </motion.aside>
  );
}
