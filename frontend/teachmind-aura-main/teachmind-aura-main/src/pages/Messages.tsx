import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Send, Paperclip, Search, FileText, X, MessageSquare, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import api from "@/lib/api";
import { useQuery } from "@tanstack/react-query";

export default function Messages() {
  const [activeContact, setActiveContact] = useState(0);
  const [showDocument, setShowDocument] = useState(false);
  const [inputText, setInputText] = useState("");
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const socketRef = useRef<WebSocket | null>(null);

  const { data: contacts, isLoading: contactsLoading } = useQuery({
    queryKey: ["contacts"],
    queryFn: async () => {
      // In a real app, fetch contacts from backend
      // For now, using a slightly more realistic list if API fails
      try {
        const response = await api.get("/chat/conversations");
        return response.data;
      } catch (e) {
        return [
          { id: "1", name: "Prof. Williams", lastMsg: "Please review Chapter 5 notes", time: "2m", unread: 2, avatar: "PW" },
          { id: "2", name: "Study Group A", lastMsg: "Meeting at 3pm tomorrow", time: "15m", unread: 0, avatar: "SA" },
        ];
      }
    }
  });

  useEffect(() => {
    if (contacts && contacts[activeContact]) {
      const roomId = contacts[activeContact].id;
      const token = localStorage.getItem("token");
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const wsUrl = `${protocol}//localhost:8000/ws/chat/${roomId}?token=${token}`;

      socketRef.current = new WebSocket(wsUrl);

      socketRef.current.onmessage = (event) => {
        const data = JSON.parse(event.data);
        setChatMessages((prev) => [...prev, data]);
      };

      socketRef.current.onclose = () => {
        console.log("WebSocket disconnected");
      };

      return () => {
        socketRef.current?.close();
      };
    }
  }, [activeContact, contacts]);

  const sendMessage = () => {
    if (inputText.trim() && socketRef.current?.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify({ content: inputText }));
      setChatMessages((prev) => [...prev, { sender: "You", text: inputText, time: new Date().toLocaleTimeString(), self: true }]);
      setInputText("");
    }
  };

  if (contactsLoading) return <div className="h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-lavender" /></div>;

  return (
    <div className="h-screen flex">
      {/* Contact List */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="w-72 border-r border-border/50 flex flex-col bg-card"
      >
        <div className="px-4 py-4 border-b border-border/30">
          <div className="flex items-center gap-2 mb-3">
            <MessageSquare className="w-5 h-5 text-lavender" />
            <h2 className="text-sm font-semibold tracking-tight">Messages</h2>
          </div>
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted/30 border border-border/30">
            <Search className="w-3.5 h-3.5 text-muted-foreground" />
            <input type="text" placeholder="Search..." className="text-xs bg-transparent outline-none flex-1 placeholder:text-muted-foreground/50" />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto custom-scrollbar">
          {contacts?.map((contact: any, i: number) => (
            <button
              key={contact.id}
              onClick={() => {
                setActiveContact(i);
                setChatMessages([]); // Reset messages for new contact
              }}
              className={cn(
                "w-full px-4 py-3 flex items-center gap-3 text-left hover:bg-muted/20 transition-colors",
                i === activeContact && "bg-lavender-light/50"
              )}
            >
              <div className="w-9 h-9 rounded-full bg-lavender-light flex items-center justify-center text-xs font-semibold text-lavender flex-shrink-0">
                {contact.avatar}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium truncate">{contact.name}</span>
                  <span className="text-[10px] text-muted-foreground">{contact.time}</span>
                </div>
                <p className="text-[11px] text-muted-foreground truncate">{contact.lastMsg}</p>
              </div>
              {contact.unread > 0 && (
                <div className="w-4.5 h-4.5 rounded-full gradient-lavender flex items-center justify-center">
                  <span className="text-[9px] text-primary-foreground font-semibold">{contact.unread}</span>
                </div>
              )}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Chat Header */}
        <div className="px-6 py-3 border-b border-border/30 flex items-center justify-between bg-card">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-lavender-light flex items-center justify-center text-xs font-semibold text-lavender">
              {contacts?.[activeContact]?.avatar}
            </div>
            <span className="text-sm font-semibold">{contacts?.[activeContact]?.name}</span>
          </div>
          <button
            onClick={() => setShowDocument(!showDocument)}
            className={cn(
              "p-2 rounded-lg transition-colors",
              showDocument ? "bg-lavender-light text-lavender" : "text-muted-foreground hover:bg-muted/50"
            )}
          >
            <FileText className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 flex overflow-hidden">
          {/* Messages */}
          <div className="flex-1 flex flex-col">
            <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-4">
              {chatMessages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={cn("flex", msg.self ? "justify-end" : "justify-start")}
                >
                  <div className={cn("max-w-md", msg.self ? "ml-12" : "mr-12")}>
                    <div
                      className={cn(
                        "px-4 py-3 rounded-2xl text-sm leading-relaxed",
                        msg.self
                          ? "gradient-lavender text-primary-foreground rounded-br-md"
                          : "bg-card border border-border/50 soft-shadow rounded-bl-md"
                      )}
                    >
                      {msg.text}
                    </div>
                    <span className="text-[10px] text-muted-foreground mt-1 block px-1">{msg.time}</span>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Input */}
            <div className="p-4 border-t border-border/30 bg-card">
              <form
                onSubmit={(e) => { e.preventDefault(); sendMessage(); }}
                className="flex items-center gap-3 px-4 py-3 rounded-xl border border-border/50 soft-shadow bg-card"
              >
                <button type="button" className="text-muted-foreground hover:text-foreground transition-colors">
                  <Paperclip className="w-4 h-4" />
                </button>
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Type a message..."
                  className="flex-1 text-sm bg-transparent outline-none placeholder:text-muted-foreground/50"
                />
                <button type="submit" className="p-2 rounded-lg gradient-lavender text-primary-foreground">
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
