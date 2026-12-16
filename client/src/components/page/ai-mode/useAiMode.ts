import { useEffect, useRef, useState } from "react";
import { useAuth } from "../../../hooks/useAuth";

export function useAiMode() {
const { user } = useAuth();
const [sessions, setSessions] = useState<ChatSession[]>([]);
const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
const [messages, setMessages] = useState<Message[]>([]);

// Ref to track the current session ID without stale closures issues
const currentSessionIdRef = useRef<string | null>(null);

const [question, setQuestion] = useState("");
const [loading, setLoading] = useState(false);
const [selectedFile, setSelectedFile] = useState<File | null>(null);
const [showHistory, setShowHistory] = useState(false);

// Voice Input State
const [isListening, setIsListening] = useState(false);
const recognitionRef = useRef<any>(null);

const messagesEndRef = useRef<HTMLDivElement>(null);
const fileInputRef = useRef<HTMLInputElement>(null);
const textAreaRef = useRef<HTMLTextAreaElement>(null);

// Abort Controller for Stop Generation
const abortControllerRef = useRef<AbortController | null>(null);

// Intro Animation State
const [showIntroGlow, setShowIntroGlow] = useState(true);

// Listen for 'reset-ai-chat' event from AiButton
useEffect(() => {
  const handleReset = () => {
    startNewChat();
  };
  window.addEventListener("reset-ai-chat", handleReset);
  return () => window.removeEventListener("reset-ai-chat", handleReset);
}, [messages, currentSessionId]); // Dependencies needed for startNewChat context if it relies on them

useEffect(() => {
  // Turn off glow after 5 seconds (adjusted per user request)
  const timer = setTimeout(() => {
    setShowIntroGlow(false);
  }, 5000);

  return () => clearTimeout(timer);
}, []);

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

// Track if user is at bottom *before* updates to decouple logic
const isUserAtBottomRef = useRef(true);
const [showScrollButton, setShowScrollButton] = useState(false);

const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
  const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
  const distanceToBottom = scrollHeight - scrollTop - clientHeight;

  // User is "at bottom" if within 100px
  const isAtBottom = distanceToBottom < 100;
  isUserAtBottomRef.current = isAtBottom;

  // Show button if NOT at bottom (distance > 300 for better UX)
  if (distanceToBottom > 300) {
    setShowScrollButton(true);
  } else {
    setShowScrollButton(false);
  }
};

const scrollToBottom = () => {
  messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
};

// Smart Auto-Scroll
useEffect(() => {
  // Only scroll if the user was already at the bottom
  if (isUserAtBottomRef.current) {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }
}, [messages]); // If messages change (streaming), and we ARE at bottom, keep scrolling.

// Also force scroll on explicit "loading start" (new query)
useEffect(() => {
  if (loading) {
    isUserAtBottomRef.current = true; // Reset to true on new chat
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }
}, [loading]);

const chatStarted = messages.length > 0;

// --- Voice Logic (Defaulted to Arabic/Auto) ---
const startListening = () => {
  if (
    !("webkitSpeechRecognition" in window) &&
    !("SpeechRecognition" in window)
  ) {
    alert("Your browser does not support voice input.");
    return;
  }

  const SpeechRecognition =
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (window as any).SpeechRecognition ||
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (window as any).webkitSpeechRecognition;
  const recognition = new SpeechRecognition();

  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.lang = "ar-EG"; // Default to Arabic as requested context implies

  recognition.onstart = () => {
    setIsListening(true);
  };

  recognition.onresult = (event: SpeechRecognitionEvent) => {
    const transcript = event.results[0][0].transcript;
    setQuestion((prev) => prev + (prev ? " " : "") + transcript);
  };

  recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
    console.error("Speech recognition error", event.error);
    setIsListening(false);
  };

  recognition.onend = () => {
    setIsListening(false);
  };

  recognition.start();
  recognitionRef.current = recognition;
};

const stopListening = () => {
  if (recognitionRef.current) {
    recognitionRef.current.stop();
    setIsListening(false);
  }
};

// --- Session Logic ---
const generateId = () => Date.now().toString();

const startNewChat = () => {
  // If we are already in a new chat (no messages), just close the history
  if (messages.length === 0) {
    setShowHistory(false);
    textAreaRef.current?.focus();
    return;
  }

  if (messages.length === 0 && currentSessionId) return;

  const newId = generateId();
  setCurrentSessionId(newId);
  currentSessionIdRef.current = newId;
  setMessages([]);
  setQuestion("");
  setShowHistory(false); // Close history on new chat
  isUserAtBottomRef.current = true; // Reset scroll state

  setTimeout(() => {
    textAreaRef.current?.focus();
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
    textAreaRef.current?.focus();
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

// --- Handlers ---
const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
  if (e.target.files?.[0]) {
    setSelectedFile(e.target.files[0]);
  }
  // Reset input so same file can be selected again if cleared
  if (e.target) e.target.value = "";
};

const clearFile = () => {
  setSelectedFile(null);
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

    const res = await fetch(`${API_URL}/chat`, {
      method: "POST",
      body: formData, // Automatic multipart/form-data
      signal: controller.signal,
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
const handleUpload = handleFileSelect;

// --- RENDER MESSAGE HELPER MOVED OUTSIDE ---
// Keeping this comment anchor but functionality is now external 'const renderMessageContent'

  return {
    sessions,
    setSessions,
    currentSessionId,
    setCurrentSessionId,
    messages,
    setMessages,
    question,
    setQuestion,
    loading,
    setLoading,
    selectedFile,
    setSelectedFile,
    showHistory,
    setShowHistory,
    isListening,
    setIsListening,
    showIntroGlow,
    setShowIntroGlow,
    isHistoryLoaded,
    setIsHistoryLoaded,
    showScrollButton,
    setShowScrollButton,
    currentSessionIdRef,
    recognitionRef,
    messagesEndRef,
    fileInputRef,
    textAreaRef,
    abortControllerRef,
    handleReset,
    timer,
    storageKey,
    saved,
    parsedSessions,
    sanitizedSessions,
    LAST_USER_KEY,
    lastUserId,
    lastSession,
    activeId,
    existingIndex,
    firstUserMsg,
    newSessions,
    isUserAtBottomRef,
    handleScroll,
    distanceToBottom,
    isAtBottom,
    scrollToBottom,
    chatStarted,
    startListening,
    SpeechRecognition,
    recognition,
    transcript,
    stopListening,
    generateId,
    startNewChat,
    newId,
    clearAllSessions,
    addMessageSafe,
    loadSession,
    deleteSession,
    handleFileSelect,
    clearFile,
    handleStop,
    newMsgs,
    lastIdx,
    handleSend,
    textToSend,
    hasFile,
    displayMsg,
    controller,
    formData,
    res,
    reader,
    decoder,
    chunk,
    errorMessage,
    handleUpload,
  };
}
