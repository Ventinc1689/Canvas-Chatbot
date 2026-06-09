import type { UserRole, Message } from "../types";

interface SidebarProps {
  role: UserRole;
  onRoleChange: (role: UserRole) => void;
  messages: Message[];
  onNewChat: () => void;
}

const STUDENT_SUGGESTIONS = [
  "What assignments are due this week?",
  "Show my current grades",
  "Any new announcements?",
  "When is my next quiz?",
];

const EDUCATOR_SUGGESTIONS = [
  "List all my courses",
  "Show ungraded submissions",
  "How many students are enrolled?",
  "Draft an announcement",
];

export default function Sidebar({ role, onRoleChange, onNewChat }: SidebarProps) {
  const suggestions = role === "student" ? STUDENT_SUGGESTIONS : EDUCATOR_SUGGESTIONS;

  return (
    <aside className="w-64 flex-shrink-0 flex flex-col border-r border-white/[0.06] bg-[#0a0a0f]">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-white/[0.06]">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#e66000] to-[#c94e00] flex items-center justify-center flex-shrink-0">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M7 1L12 4V10L7 13L2 10V4L7 1Z" stroke="white" strokeWidth="1.5" strokeLinejoin="round"/>
              <path d="M7 5V9M5 7H9" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </div>
          <span className="text-sm font-semibold tracking-tight text-white">Canvas AI</span>
        </div>
      </div>

      {/* Role toggle */}
      <div className="px-4 py-4 border-b border-white/[0.06]">
        <p className="text-[10px] uppercase tracking-widest text-white/30 mb-2.5 font-medium">Mode</p>
        <div className="flex rounded-lg overflow-hidden border border-white/[0.08] bg-white/[0.03]">
          <button
            onClick={() => onRoleChange("student")}
            className={`flex-1 py-1.5 text-xs font-medium transition-all ${
              role === "student"
                ? "bg-[#e66000] text-white"
                : "text-white/40 hover:text-white/70"
            }`}
          >
            Student
          </button>
          <button
            onClick={() => onRoleChange("educator")}
            className={`flex-1 py-1.5 text-xs font-medium transition-all ${
              role === "educator"
                ? "bg-[#e66000] text-white"
                : "text-white/40 hover:text-white/70"
            }`}
          >
            Educator
          </button>
        </div>
      </div>

      {/* New chat */}
      <div className="px-4 py-3 border-b border-white/[0.06]">
        <button
          onClick={onNewChat}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-white/50 hover:text-white/80 hover:bg-white/[0.05] transition-all border border-white/[0.06]"
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M6 1V11M1 6H11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
          New conversation
        </button>
      </div>

      {/* Suggestions */}
      <div className="flex-1 px-4 py-4 overflow-y-auto">
        <p className="text-[10px] uppercase tracking-widest text-white/30 mb-2.5 font-medium">Try asking</p>
        <div className="flex flex-col gap-1.5">
          {suggestions.map((s) => (
            <button
              key={s}
              className="text-left text-xs text-white/40 hover:text-white/70 hover:bg-white/[0.04] px-3 py-2 rounded-lg transition-all leading-relaxed"
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="px-4 py-4 border-t border-white/[0.06]">
        <div className="flex items-center gap-2.5">
          <div className="w-6 h-6 rounded-full bg-[#e66000]/20 flex items-center justify-center">
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <circle cx="6" cy="4" r="2" stroke="#e66000" strokeWidth="1.2"/>
              <path d="M2 10C2 8.343 3.791 7 6 7C8.209 7 10 8.343 10 10" stroke="#e66000" strokeWidth="1.2" strokeLinecap="round"/>
            </svg>
          </div>
          <div>
            <p className="text-[11px] font-medium text-white/60 capitalize">{role}</p>
            <p className="text-[10px] text-white/25">Canvas LMS</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
