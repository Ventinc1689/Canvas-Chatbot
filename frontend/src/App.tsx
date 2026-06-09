import { useState } from "react";
import ChatWindow from "./components/ChatWindow";
import Sidebar from "./components/Sidebar";
import type { Message, UserRole } from "./types";

export default function App() {
  const [role, setRole] = useState<UserRole>("student");
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        role === "student"
          ? "Hi! I'm your Canvas AI assistant. I can help you check grades, upcoming assignments, course announcements, and more. What would you like to know?"
          : "Hi! I'm your Canvas AI assistant. I can help you manage courses, review student submissions, post announcements, and more. What would you like to do?",
      timestamp: new Date(),
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);

  const handleRoleChange = (newRole: UserRole) => {
    setRole(newRole);
    setMessages([
      {
        id: "welcome-" + newRole,
        role: "assistant",
        content:
          newRole === "student"
            ? "Hi! I'm your Canvas AI assistant. I can help you check grades, upcoming assignments, course announcements, and more. What would you like to know?"
            : "Hi! I'm your Canvas AI assistant. I can help you manage courses, review student submissions, post announcements, and more. What would you like to do?",
        timestamp: new Date(),
      },
    ]);
  };

  const sendMessage = async (content: string) => {
    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      content,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const res = await fetch(
        import.meta.env.VITE_API_URL || "http://localhost:3000/chat",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: content,
            role,
            history: messages.map((m) => ({
              role: m.role === "assistant" ? "assistant" : "user",
              content: m.content,
            })),
          }),
        }
      );

      const data = await res.json();
      const assistantMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: data.response || "Sorry, I couldn't get a response.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content:
            "Sorry, I'm having trouble connecting to the server. Please try again.",
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-[#0f0f14] text-white font-sans overflow-hidden">
      <Sidebar role={role} onRoleChange={handleRoleChange} messages={messages} onNewChat={() => handleRoleChange(role)} />
      <ChatWindow messages={messages} isLoading={isLoading} onSend={sendMessage} role={role} />
    </div>
  );
}
