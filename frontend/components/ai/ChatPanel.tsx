"use client";
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Bot, User, Sparkles, X, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import { useChat } from "@/hooks/useChat";

export default function ChatPanel() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const { messages, loading, suggestions, sendMessage, clearChat } = useChat();
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function handleSend(text?: string) {
    const msg = text || input.trim();
    if (!msg) return;
    setInput("");
    await sendMessage(msg);
  }

  return (
    <>
      {/* Floating button */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-r from-neon-purple to-neon-blue text-white rounded-2xl shadow-glow flex items-center justify-center z-40"
      >
        <Sparkles className="w-6 h-6" />
      </motion.button>

      {/* Panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-24 right-6 w-96 h-[560px] glass-panel rounded-2xl shadow-glass-lg flex flex-col z-50"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.06] bg-gradient-to-r from-neon-purple/10 to-neon-blue/10 rounded-t-2xl">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 bg-gradient-to-r from-neon-purple to-neon-blue rounded-lg flex items-center justify-center">
                  <Bot className="w-3.5 h-3.5 text-white" />
                </div>
                <span className="text-gray-200 font-semibold text-sm">SocialLens AI</span>
                <span className="text-gray-600 text-xs">· Gemini</span>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={clearChat} className="text-gray-500 hover:text-gray-300 text-xs transition-colors">Clear</button>
                <button onClick={() => setOpen(false)} className="text-gray-500 hover:text-gray-300 transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.length === 0 && (
                <div className="text-center py-8">
                  <MessageSquare className="w-10 h-10 text-gray-700 mx-auto mb-3" />
                  <p className="text-sm font-medium text-gray-400">Ask me about your analytics</p>
                  <p className="text-xs text-gray-600 mt-1">I have access to all your connected platform data</p>
                  <div className="mt-4 space-y-2">
                    {["Which platform performed best this month?", "What's my engagement rate?", "Show follower growth comparison"].map((q) => (
                      <button key={q} onClick={() => handleSend(q)} className="block w-full text-left text-xs text-neon-purple/80 bg-neon-purple/5 hover:bg-neon-purple/10 px-3 py-2.5 rounded-xl transition-colors border border-neon-purple/10">
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={cn("flex gap-2", msg.role === "user" ? "justify-end" : "justify-start")}
                >
                  {msg.role === "model" && (
                    <div className="w-7 h-7 rounded-full bg-gradient-to-r from-neon-purple/20 to-neon-blue/20 flex items-center justify-center flex-shrink-0 mt-0.5 border border-neon-purple/20">
                      <Bot className="w-3.5 h-3.5 text-neon-purple" />
                    </div>
                  )}
                  <div className={cn(
                    "max-w-[80%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed",
                    msg.role === "user"
                      ? "bg-gradient-to-r from-neon-purple to-neon-blue text-white rounded-tr-sm"
                      : "bg-white/[0.04] text-gray-300 rounded-tl-sm border border-white/[0.06]"
                  )}>
                    {msg.content}
                  </div>
                  {msg.role === "user" && (
                    <div className="w-7 h-7 rounded-full bg-white/[0.06] flex items-center justify-center flex-shrink-0 mt-0.5">
                      <User className="w-3.5 h-3.5 text-gray-400" />
                    </div>
                  )}
                </motion.div>
              ))}

              {loading && (
                <div className="flex gap-2 justify-start">
                  <div className="w-7 h-7 rounded-full bg-gradient-to-r from-neon-purple/20 to-neon-blue/20 flex items-center justify-center border border-neon-purple/20">
                    <Bot className="w-3.5 h-3.5 text-neon-purple" />
                  </div>
                  <div className="bg-white/[0.04] border border-white/[0.06] px-4 py-3 rounded-2xl rounded-tl-sm">
                    <div className="flex gap-1.5">
                      {[0, 1, 2].map((i) => (
                        <div key={i} className="w-1.5 h-1.5 bg-neon-purple/60 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {suggestions.length > 0 && !loading && (
                <div className="space-y-1.5 pt-1">
                  {suggestions.map((q) => (
                    <button key={q} onClick={() => handleSend(q)} className="block w-full text-left text-xs text-neon-purple/80 bg-neon-purple/5 hover:bg-neon-purple/10 px-3 py-2 rounded-xl transition-colors border border-neon-purple/10">
                      {q}
                    </button>
                  ))}
                </div>
              )}

              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <div className="p-3 border-t border-white/[0.06]">
              <div className="flex gap-2">
                <input
                  className="flex-1 text-sm px-4 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06] text-gray-200 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-neon-purple/30 focus:border-neon-purple/30 transition-all"
                  placeholder="Ask about your analytics..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
                  disabled={loading}
                />
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleSend()}
                  disabled={!input.trim() || loading}
                  className="w-10 h-10 bg-gradient-to-r from-neon-purple to-neon-blue disabled:opacity-30 text-white rounded-xl flex items-center justify-center transition-all"
                >
                  <Send className="w-4 h-4" />
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
