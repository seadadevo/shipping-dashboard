import { useState, useRef, useEffect } from "react";
import { useAuth } from "./useAuth";
import { API_BASE } from "../lib/api";
import type { Message, ChatSession } from "../components/page/ai/types";

const API_URL = `${API_BASE}/api/ai`;

interface UseAiChatOptions {
  setQuestion: (value: string) => void;
  selectedFile: File | null;
  clearFile: () => void;
  focusInput: () => void;
  onNewChat: () => void;
}

export const useAiChat = ({
  setQuestion,
  selectedFile,
  clearFile,
  focusInput,
  onNewChat,
}: UseAiChatOptions) => {
  const { user } = useAuth();

  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);

  // Ref to track the current session ID without stale closures issues
  const currentSessionIdRef = useRef<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  // Abort Controller for Stop Generation
  const abortControllerRef = useRef<AbortController | null>(null);
  // Listen for 'reset-ai-chat' event from AiButton
  useEffect(() => {
    const handleReset = () => {
      startNewChat();
    };
    window.addEventListener("reset-ai-chat", handleReset);
    return () => window.removeEventListener("reset-ai-chat", handleReset);
  }, [messages, currentSessionId]); // Dependencies needed for startNewChat context if it relies on them
  // Sync ref with state
  useEffect(() => {
    currentSessionIdRef.current = currentSessionId;
  }, [currentSessionId]);
  const [isHistoryLoaded, setIsHistoryLoaded] = useState(false);
  // Load sessions
  useEffect(() => {
    if (!user) return;
    const storageKey = `ai_chat_sessions_${user._id}`;
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      try {
        const parsedSessions = JSON.parse(saved);
        // Ensure legacy sessions don't animate on load
        const sanitizedSessions = parsedSessions.map((s: ChatSession) => ({
          ...s,
          messages: s.messages.map((m) => ({ ...m, isAnimated: false })),
        }));
        setSessions(sanitizedSessions);

        // CHECK LAST ACTIVE USER FOR RESTORE LOGIC
        const LAST_USER_KEY = "ai_last_active_user_id";
        const lastUserId = localStorage.getItem(LAST_USER_KEY);

        // Only auto-restore if we are returning as the SAME user
        if (lastUserId === user._id) {
          if (sanitizedSessions.length > 0) {
            const lastSession = sanitizedSessions[0];
            setCurrentSessionId(lastSession.id);
            setMessages(lastSession.messages);
          }
        } else {
          // New User Login / Switch: Start Fresh
          localStorage.setItem(LAST_USER_KEY, user._id);
          setCurrentSessionId(null);
          setMessages([]);
        }
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    } else {
      setSessions([]); // Clear sessions if none for this user
    }
    setIsHistoryLoaded(true);
  }, [user]);
  // Save sessions
  useEffect(() => {
    if (!user || !isHistoryLoaded) return;
    const storageKey = `ai_chat_sessions_${user._id}`;
    if (sessions.length > 0) {
      localStorage.setItem(storageKey, JSON.stringify(sessions));
    } else if (localStorage.getItem(storageKey)) {
      localStorage.removeItem(storageKey);
    }
  }, [sessions, user, isHistoryLoaded]);
  // Update session list when messages change
  useEffect(() => {
    // Use the ref to ensure we have the latest ID even if effect runs oddly
    const activeId = currentSessionIdRef.current;

    if (!activeId || messages.length === 0) return;

    setSessions((prev) => {
      const existingIndex = prev.findIndex((s) => s.id === activeId);
      let title = "New Chat";
      const firstUserMsg = messages.find((m) => m.sender === "user");

      if (existingIndex >= 0) {
        title = prev[existingIndex].title;
        if (title === "New Chat" && firstUserMsg) {
          title =
            firstUserMsg.text.slice(0, 30) +
            (firstUserMsg.text.length > 30 ? "..." : "");
        }
      } else if (firstUserMsg) {
        title =
          firstUserMsg.text.slice(0, 30) +
          (firstUserMsg.text.length > 30 ? "..." : "");
      }

      const updatedSession: ChatSession = {
        id: activeId,
        title,
        messages,
        date: new Date().toISOString(),
      };

      if (existingIndex >= 0) {
        const newSessions = [...prev];
        newSessions[existingIndex] = updatedSession;
        newSessions.sort(
          (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
        );
        return newSessions;
      } else {
        return [updatedSession, ...prev];
      }
    });
  }, [messages]);
  const chatStarted = messages.length > 0;
  // --- Session Logic ---
  const generateId = () => Date.now().toString();

  const startNewChat = () => {
    // If we are already in a new chat (no messages), just close the history
    if (messages.length === 0) {
      setShowHistory(false);
      focusInput();
      return;
    }

    if (messages.length === 0 && currentSessionId) return;

    const newId = generateId();
    setCurrentSessionId(newId);
    currentSessionIdRef.current = newId;
    setMessages([]);
    setQuestion("");
    setShowHistory(false); // Close history on new chat
    onNewChat(); // Reset scroll state

    setTimeout(() => {
      focusInput();
    }, 100);

    // Stop any ongoing generation when starting new chat
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setLoading(false);

    setMessages([]);
    setQuestion("");
    setShowHistory(false); // Close history on new chat
  };

  const clearAllSessions = () => {
    if (window.confirm("هل أنت متأكد من حذف جميع المحادثات؟")) {
      setSessions([]);
      setMessages([]);
      setCurrentSessionId(null);
      currentSessionIdRef.current = null;
      setShowHistory(false);
    }
  };

  const addMessageSafe = (
    sender: "user" | "ai",
    text: string,
    animate = false
  ) => {
    let activeId = currentSessionIdRef.current;
    if (!activeId) {
      activeId = generateId();
      setCurrentSessionId(activeId);
      currentSessionIdRef.current = activeId;
    }
    setMessages((prev) => [...prev, { sender, text, isAnimated: animate }]);
  };

  const loadSession = (session: ChatSession) => {
    setCurrentSessionId(session.id);
    currentSessionIdRef.current = session.id;
    setMessages(session.messages);
    setShowHistory(false); // Close history drawer on selection

    setTimeout(() => {
      focusInput();
    }, 100);
  };

  const deleteSession = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setSessions((prev) => prev.filter((s) => s.id !== id));
    if (currentSessionId === id) {
      setCurrentSessionId(null);
      currentSessionIdRef.current = null;
      setMessages([]);
    }
  };

  const handleStop = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      setLoading(false);
      // Add cancelled message
      setMessages((prev) => {
        const newMsgs = [...prev];
        const lastIdx = newMsgs.length - 1;
        if (lastIdx >= 0 && newMsgs[lastIdx].sender === "ai") {
          newMsgs[lastIdx].text += " [Stopped by user]";
        }
        return newMsgs;
      });
    }
  };
  const handleSend = async (textOverride?: string) => {
    const textToSend = textOverride || question;
    const hasFile = !!selectedFile;

    if (!textToSend.trim() && !hasFile) return;

    // Display User Message
    const displayMsg = hasFile
      ? textToSend
        ? `${textToSend} \n[Attached: ${selectedFile?.name}]`
        : `[Uploaded: ${selectedFile?.name}]`
      : textToSend;

    addMessageSafe("user", displayMsg);
    setQuestion("");
    clearFile(); // Remove chip immediately
    setLoading(true);

    // Create new abort controller
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const formData = new FormData();
      if (textToSend.trim()) formData.append("question", textToSend);
      if (hasFile && selectedFile) formData.append("file", selectedFile);

      // Inject User Context for RBAC
      if (user) {
        formData.append("userId", user._id);
        formData.append("userType", user.userType);
      }

      // The assistant endpoint now requires a signed-in session; send the
      // token explicitly so it also works when the API is on another origin.
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_URL}/chat`, {
        method: "POST",
        body: formData, // Automatic multipart/form-data
        signal: controller.signal,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      // STREAMING RESPONSE HANDLER
      addMessageSafe("ai", ""); // Init empty AI message

      const reader = res.body?.getReader();
      const decoder = new TextDecoder("utf-8");

      if (!reader) throw new Error("No reader available");

      let done = false;
      let accumulatedText = "";

      while (!done) {
        const { value, done: doneReading } = await reader.read();
        done = doneReading;
        if (value) {
          const chunk = decoder.decode(value, { stream: true });

          // Handle potential JSON error response from server if it wasn't a stream?
          // Our server sets text/plain for stream. If error, it might send json.
          // Assuming stream is pure text for now.

          accumulatedText += chunk;

          setMessages((prev) => {
            const newMsgs = [...prev];
            // Update the last message (which is the AI one we just added)
            const lastIdx = newMsgs.length - 1;
            if (lastIdx >= 0 && newMsgs[lastIdx].sender === "ai") {
              newMsgs[lastIdx].text = accumulatedText;
            }
            return newMsgs;
          });
        }
      }
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === "AbortError") {
        console.log("Generation stopped by user");
        return;
      }

      console.error("Chat Error:", err);
      // If we already started streaming, appending error might be weird, but okay
      setMessages((prev) => {
        const newMsgs = [...prev];
        const lastIdx = newMsgs.length - 1;
        const errorMessage =
          err instanceof Error ? err.message : "حدث خطأ غير متوقع";
        if (lastIdx >= 0 && newMsgs[lastIdx].sender === "ai") {
          newMsgs[lastIdx].text += `\n⚠️ حدث خطأ: ${errorMessage}`;
        } else {
          // If failed before start
          newMsgs.push({
            sender: "ai",
            text: `⚠️ حدث خطأ: ${errorMessage}`,
          });
        }
        return newMsgs;
      });
    } finally {
      if (abortControllerRef.current === controller) {
        setLoading(false);
        abortControllerRef.current = null;
      }
    }
  };

  // Alias for legacy props compatibility if needed, though we should update usage

  return {
    sessions,
    currentSessionId,
    messages,
    loading,
    showHistory,
    setShowHistory,
    chatStarted,
    startNewChat,
    clearAllSessions,
    loadSession,
    deleteSession,
    handleSend,
    handleStop,
  };
};
