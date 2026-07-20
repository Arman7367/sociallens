"use client";
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Send,
  Bot,
  User,
  Sparkles,
  Target,
  TrendingUp,
  Lightbulb,
  BarChart2,
  Zap,
  Hash,
  Calendar,
  ArrowUp,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useEvaluator } from "@/hooks/useEvaluator";

const STARTER_PROMPTS = [
  {
    label: "Full Account Evaluation",
    prompt: "Give me a full account health evaluation with a score out of 100",
    icon: Target,
    gradient: "from-violet-500 to-purple-600",
  },
  {
    label: "Improve Engagement",
    prompt: "How can I improve my engagement rate? Give me specific strategies",
    icon: TrendingUp,
    gradient: "from-blue-500 to-cyan-500",
  },
  {
    label: "Content Suggestions",
    prompt: "What type of content should I post more of based on my data?",
    icon: Lightbulb,
    gradient: "from-amber-500 to-orange-500",
  },
  {
    label: "Growth Strategy",
    prompt: "How can I grow my followers faster? Create a step-by-step plan",
    icon: ArrowUp,
    gradient: "from-emerald-500 to-green-500",
  },
  {
    label: "Weekly Content Plan",
    prompt: "Create a detailed weekly content plan for me with specific post ideas",
    icon: Calendar,
    gradient: "from-pink-500 to-rose-500",
  },
  {
    label: "Hashtag Strategy",
    prompt: "What hashtag strategy should I use? Give me specific hashtag groups",
    icon: Hash,
    gradient: "from-indigo-500 to-blue-500",
  },
];

export default function EvaluatorPage() {
  const [input, setInput] = useState("");
  const { messages, loading, suggestions, sendMessage, clearChat } = useEvaluator();
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function handleSend(text?: string) {
    const msg = text || input.trim();
    if (!msg) return;
    setInput("");
    await sendMessage(msg);
  }

  // Simple markdown-like renderer for bold and bullet points
  function renderMarkdown(text: string) {
    const lines = text.split("\n");
    return lines.map((line, i) => {
      // Bold headers
      const boldParsed = line.replace(/\*\*(.*?)\*\*/g, '<strong class="text-white font-semibold">$1</strong>');
      // Bullet points
      if (line.trim().startsWith("- ") || line.trim().startsWith("• ")) {
        return (
          <div key={i} className="flex gap-2 ml-2 my-0.5">
            <span className="text-neon-purple mt-1 shrink-0">•</span>
            <span dangerouslySetInnerHTML={{ __html: boldParsed.replace(/^[\s]*[-•]\s*/, "") }} />
          </div>
        );
      }
      // Numbered lists
      const numMatch = line.trim().match(/^(\d+)\.\s(.*)$/);
      if (numMatch) {
        return (
          <div key={i} className="flex gap-2 ml-2 my-0.5">
            <span className="text-neon-cyan font-semibold shrink-0">{numMatch[1]}.</span>
            <span dangerouslySetInnerHTML={{ __html: boldParsed.replace(/^\s*\d+\.\s*/, "") }} />
          </div>
        );
      }
      // Empty lines
      if (!line.trim()) return <div key={i} className="h-2" />;
      // Regular text
      return <p key={i} className="my-0.5" dangerouslySetInnerHTML={{ __html: boldParsed }} />;
    });
  }

  const hasMessages = messages.length > 0;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-start justify-between"
      >
        <div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="absolute -inset-1 bg-gradient-to-r from-neon-purple to-neon-cyan rounded-xl blur-sm opacity-60" />
              <div className="relative w-10 h-10 bg-gradient-to-r from-neon-purple to-neon-cyan rounded-xl flex items-center justify-center">
                <Zap className="w-5 h-5 text-white" />
              </div>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">AI Evaluator</h1>
              <p className="text-gray-500 text-sm mt-0.5">
                Get personalized improvement suggestions for your accounts &amp; content
              </p>
            </div>
          </div>
        </div>
        {hasMessages && (
          <motion.button
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={clearChat}
            className="flex items-center gap-2 text-sm text-gray-500 hover:text-red-400 transition-colors px-3 py-2 rounded-xl hover:bg-red-500/5 border border-white/[0.06] hover:border-red-500/20"
          >
            <Trash2 className="w-3.5 h-3.5" />
            New Evaluation
          </motion.button>
        )}
      </motion.div>

      {/* Chat Area */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="card flex flex-col"
        style={{ minHeight: "calc(100vh - 220px)" }}
      >
        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {/* Empty State */}
          {!hasMessages && (
            <div className="flex flex-col items-center justify-center h-full py-8">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="relative mb-6"
              >
                <div className="absolute -inset-4 bg-gradient-to-r from-neon-purple/20 to-neon-cyan/20 rounded-full blur-xl" />
                <div className="relative w-16 h-16 bg-gradient-to-r from-neon-purple/10 to-neon-cyan/10 rounded-2xl flex items-center justify-center border border-neon-purple/20">
                  <Sparkles className="w-8 h-8 text-neon-purple" />
                </div>
              </motion.div>
              <h2 className="text-lg font-semibold text-white mb-1">
                What would you like to improve?
              </h2>
              <p className="text-sm text-gray-500 text-center max-w-md mb-8">
                I&apos;ll analyze your connected accounts and give you personalized,
                actionable recommendations to boost your social media presence.
              </p>

              {/* Starter Prompt Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 w-full max-w-3xl">
                {STARTER_PROMPTS.map((item, i) => (
                  <motion.button
                    key={item.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 + i * 0.05 }}
                    whileHover={{ scale: 1.02, y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleSend(item.prompt)}
                    className="group relative text-left p-4 rounded-xl bg-white/[0.02] border border-white/[0.06] hover:bg-white/[0.05] hover:border-white/[0.12] transition-all duration-300"
                  >
                    <div className={cn(
                      "w-8 h-8 rounded-lg bg-gradient-to-r flex items-center justify-center mb-3",
                      item.gradient
                    )}>
                      <item.icon className="w-4 h-4 text-white" />
                    </div>
                    <p className="text-sm font-medium text-gray-200 group-hover:text-white transition-colors">
                      {item.label}
                    </p>
                    <p className="text-xs text-gray-600 mt-1 line-clamp-2">
                      {item.prompt}
                    </p>
                  </motion.button>
                ))}
              </div>
            </div>
          )}

          {/* Messages */}
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn("flex gap-3", msg.role === "user" ? "justify-end" : "justify-start")}
            >
              {msg.role === "model" && (
                <div className="w-8 h-8 rounded-xl bg-gradient-to-r from-neon-purple/20 to-neon-cyan/20 flex items-center justify-center flex-shrink-0 mt-1 border border-neon-purple/20">
                  <Bot className="w-4 h-4 text-neon-purple" />
                </div>
              )}
              <div
                className={cn(
                  "max-w-[75%] px-4 py-3 rounded-2xl text-sm leading-relaxed",
                  msg.role === "user"
                    ? "bg-gradient-to-r from-neon-purple to-neon-blue text-white rounded-tr-sm"
                    : "bg-white/[0.04] text-gray-300 rounded-tl-sm border border-white/[0.06]"
                )}
              >
                {msg.role === "model" ? (
                  <div className="space-y-0.5">{renderMarkdown(msg.content)}</div>
                ) : (
                  msg.content
                )}
              </div>
              {msg.role === "user" && (
                <div className="w-8 h-8 rounded-xl bg-white/[0.06] flex items-center justify-center flex-shrink-0 mt-1">
                  <User className="w-4 h-4 text-gray-400" />
                </div>
              )}
            </motion.div>
          ))}

          {/* Loading indicator */}
          {loading && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex gap-3 justify-start"
            >
              <div className="w-8 h-8 rounded-xl bg-gradient-to-r from-neon-purple/20 to-neon-cyan/20 flex items-center justify-center border border-neon-purple/20">
                <Bot className="w-4 h-4 text-neon-purple" />
              </div>
              <div className="bg-white/[0.04] border border-white/[0.06] px-5 py-4 rounded-2xl rounded-tl-sm">
                <div className="flex items-center gap-2">
                  <div className="flex gap-1.5">
                    {[0, 1, 2].map((i) => (
                      <div
                        key={i}
                        className="w-2 h-2 bg-neon-purple/60 rounded-full animate-bounce"
                        style={{ animationDelay: `${i * 0.15}s` }}
                      />
                    ))}
                  </div>
                  <span className="text-xs text-gray-600 ml-2">Analyzing your account...</span>
                </div>
              </div>
            </motion.div>
          )}

          {/* Follow-up Suggestions */}
          {suggestions.length > 0 && !loading && hasMessages && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-wrap gap-2 pt-2 pl-11"
            >
              {suggestions.map((q) => (
                <button
                  key={q}
                  onClick={() => handleSend(q)}
                  className="text-xs text-neon-purple/80 bg-neon-purple/5 hover:bg-neon-purple/10 px-3 py-2 rounded-xl transition-colors border border-neon-purple/10 hover:border-neon-purple/20"
                >
                  {q}
                </button>
              ))}
            </motion.div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 border-t border-white/[0.06] bg-white/[0.01]">
          <div className="flex gap-3 max-w-4xl mx-auto">
            <input
              ref={inputRef}
              className="flex-1 text-sm px-5 py-3.5 rounded-xl bg-white/[0.03] border border-white/[0.06] text-gray-200 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-neon-purple/30 focus:border-neon-purple/30 transition-all"
              placeholder="Ask for account evaluation, content tips, growth strategies..."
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
              className="w-12 h-12 bg-gradient-to-r from-neon-purple to-neon-cyan disabled:opacity-30 text-white rounded-xl flex items-center justify-center transition-all shadow-lg shadow-neon-purple/20 disabled:shadow-none"
            >
              <Send className="w-4 h-4" />
            </motion.button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
