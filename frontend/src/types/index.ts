export type UserRole = "student" | "educator";

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

export interface ChatRequest {
  message: string;
  role: UserRole;
  history: { role: "user" | "assistant"; content: string }[];
}

export interface ChatResponse {
  response: string;
}
