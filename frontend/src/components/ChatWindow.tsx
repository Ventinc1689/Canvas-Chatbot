import { useEffect, useRef, useState } from "react";
import type { Message, UserRole } from "../types";
import MessageBubble from "./MessageBubble";
import TypingIndicator from "./TypingIndicator";

interface ChatWindowProps {
  messages: Message[];
  isLoading: boolean;
  onSend: (content: string) => void;
  role: UserRole;
}

export default function ChatWindow({ messages, isLoading, onSend, role }: ChatWindowProps) {
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;
    onSend(trimmed);
    setInput("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInput = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 140) + "px";
  };

  return (
    <div className="flex-1 flex flex-col min-w-0">
      {/* Header */}
      <header className="px-6 py-4 border-b border-white/[0.06] flex items-center justify-between flex-shrink-0">
        <div>
          <h1 className="text-sm font-semibold text-white">
            {role === "student" ? "Student Assistant" : "Educator Assistant"}
          </h1>
          <p className="text-xs text-white/30 mt-0.5">Powered by Amazon Bedrock + Canvas MCP</p>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-[11px] text-white/30">Connected</span>
        </div>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-1">
        <div className="max-w-2xl mx-auto">
          {messages.map((msg) => (
            <MessageBubble key={msg.id} message={msg} />
          ))}
          {isLoading && <TypingIndicator />}
          <div ref={bottomRef} />
        </div>
      </div>

      {/* Input */}
      <div className="px-4 py-4 border-t border-white/[0.06] flex-shrink-0">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-end gap-3 bg-white/[0.04] border border-white/[0.08] rounded-2xl px-4 py-3 focus-within:border-[#e66000]/40 transition-colors">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              onInput={handleInput}
              placeholder={
                role === "student"
                  ? "Ask about grades, assignments, announcements..."
                  : "Ask about courses, students, submissions..."
              }
              rows={1}
              className="flex-1 bg-transparent text-sm text-white placeholder-white/20 resize-none outline-none leading-relaxed"
              style={{ maxHeight: "140px" }}
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              className="w-8 h-8 rounded-xl bg-[#e66000] flex items-center justify-center flex-shrink-0 disabled:opacity-25 hover:bg-[#d45800] transition-colors active:scale-95"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M12 7L2 2L4.5 7L2 12L12 7Z" fill="white" strokeLinejoin="round"/>
              </svg>
            </button>
          </div>
          <p className="text-[10px] text-white/15 text-center mt-2">
            Canvas AI can make mistakes. Verify important information in Canvas directly.
          </p>
        </div>
      </div>
    </div>
  );
}
