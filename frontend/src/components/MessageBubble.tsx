import type { Message } from "../types";

interface MessageBubbleProps {
  message: Message;
}

function formatContent(content: string): string {
  return content
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.*?)\*/g, "<em>$1</em>")
    .replace(/`(.*?)`/g, '<code class="bg-white/10 px-1 py-0.5 rounded text-xs font-mono">$1</code>')
    .replace(/\n/g, "<br/>");
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export default function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === "user";

  if (isUser) {
    return (
      <div className="flex justify-end mb-4">
        <div className="max-w-[75%]">
          <div className="bg-[#e66000] text-white text-sm px-4 py-2.5 rounded-2xl rounded-tr-sm leading-relaxed">
            {message.content}
          </div>
          <p className="text-[10px] text-white/20 text-right mt-1 pr-1">
            {formatTime(message.timestamp)}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-3 mb-4">
      <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#e66000] to-[#c94e00] flex items-center justify-center flex-shrink-0 mt-0.5">
        <svg width="12" height="12" viewBox="0 0 14 14" fill="none">
          <path d="M7 1L12 4V10L7 13L2 10V4L7 1Z" stroke="white" strokeWidth="1.5" strokeLinejoin="round"/>
          <path d="M7 5V9M5 7H9" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
        </svg>
      </div>
      <div className="flex-1 min-w-0">
        <div className="bg-white/[0.04] border border-white/[0.06] text-white/85 text-sm px-4 py-2.5 rounded-2xl rounded-tl-sm leading-relaxed">
          <div
            dangerouslySetInnerHTML={{ __html: formatContent(message.content) }}
            className="prose-canvas"
          />
        </div>
        <p className="text-[10px] text-white/20 mt-1 pl-1">
          {formatTime(message.timestamp)}
        </p>
      </div>
    </div>
  );
}
