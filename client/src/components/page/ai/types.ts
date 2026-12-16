export interface Message {
  sender: "user" | "ai";
  text: string;
  isAnimated?: boolean; // New flag for typing effect
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  date: string;
}
