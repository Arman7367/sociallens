"use client";
import { useState, useCallback } from "react";
import api from "@/lib/api";
import { ChatMessage } from "@/types";

export function useEvaluator() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const sendMessage = useCallback(async (content: string) => {
    const userMsg: ChatMessage = { role: "user", content };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      const res = await api.post("/api/ai/evaluate", {
        message: content,
        history: messages.slice(-10),
      });
      const aiMsg: ChatMessage = { role: "model", content: res.data.reply };
      setMessages((prev) => [...prev, aiMsg]);
      setSuggestions(res.data.suggested_questions || []);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "model", content: "Sorry, I couldn't process that evaluation. Please try again." },
      ]);
    } finally {
      setLoading(false);
    }
  }, [messages]);

  const clearChat = () => { setMessages([]); setSuggestions([]); };

  return { messages, loading, suggestions, sendMessage, clearChat };
}
