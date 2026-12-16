import { useState, useRef, useEffect } from "react";
import {
  Sparkles,
  Edit,
  Loader2,
  Trash2,
  Menu,
  Clock,
  ChevronLeft,
  ArrowDown,
} from "lucide-react";
import { SUGGESTIONS } from "./ai/constants";
import { InputBox } from "./ai/InputBox";
import { renderMessageContent } from "./ai/renderMessageContent";
import { useAiFileInput } from "../../hooks/useAiFileInput";
import { useAiSpeechInput } from "../../hooks/useAiSpeechInput";
import { useAiChat } from "../../hooks/useAiChat";

const AiMode = () => {

  const [question, setQuestion] = useState("");

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textAreaRef = useRef<HTMLTextAreaElement>(null);

  // Intro Animation State
  const [showIntroGlow, setShowIntroGlow] = useState(true);

  const isUserAtBottomRef = useRef(true);
  const [showScrollButton, setShowScrollButton] = useState(false);

  useEffect(() => {
    // Turn off glow after 5 seconds (adjusted per user request)
    const timer = setTimeout(() => {
      setShowIntroGlow(false);
    }, 5000);

    return () => clearTimeout(timer);
  }, []);

  const { selectedFile, fileInputRef, handleFileSelect, clearFile } =
    useAiFileInput();
  const { isListening, startListening, stopListening } =
    useAiSpeechInput(setQuestion);
  const {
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
  } = useAiChat({
    setQuestion,
    selectedFile,
    clearFile,
    focusInput: () => textAreaRef.current?.focus(),
    onNewChat: () => {
      isUserAtBottomRef.current = true;
    },
  });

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


  const handleUpload = handleFileSelect;

  return (
    // Main Container
    <div className="flex bg-background h-[calc(100vh-theme(spacing.16))] w-full text-foreground font-sans overflow-hidden">
      {/* 
          1. FIXED ICON RAIL
          Always visible, width 16
       */}
      <div className="w-16 flex flex-col items-center py-4 gap-6 shrink-0 h-full border-l border-border bg-card z-50 relative">
        <button
          onClick={startNewChat}
          title="محادثة جديدة"
          className="p-3 bg-primary/10 text-primary rounded-xl hover:bg-primary/20 hover:scale-105 transition-all duration-200"
        >
          <Edit className="h-5 w-5" />
        </button>

        <button
          onClick={() => setShowHistory(!showHistory)}
          title="Sijil"
          className={`p-3 rounded-xl transition-all duration-200 relative ${
            showHistory
              ? "bg-accent text-foreground"
              : "text-muted-foreground hover:text-foreground hover:bg-accent"
          }`}
        >
          <Clock className="h-5 w-5" />
          {sessions.length > 0 && (
            <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-red-500 border border-card pointer-events-none" />
          )}
        </button>
      </div>

      {/* 
          2. SLIDING DRAWER
          Sitting next to the rail. Width 0 -> 64 (16rem).
       */}
      <div
        className={`
           flex flex-col bg-card border-r border-border shrink-0 overflow-hidden transition-all duration-300 ease-in-out
           ${showHistory ? "w-64 opacity-100" : "w-0 opacity-0 border-none"}
         `}
      >
        {/* Drawer Content */}
        <div className="flex flex-col h-full w-64">
          {/* Match Image Header: Left Arrow, Right Buttons */}
          <div className="flex items-center justify-between p-4 pb-2">
            <button
              onClick={() => setShowHistory(false)}
              className="text-muted-foreground hover:text-foreground transition-colors p-1"
              title="Close"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-1">
              <button
                onClick={startNewChat}
                className="text-muted-foreground hover:text-foreground transition-colors p-2 rounded-lg hover:bg-accent"
                title="محادثة جديدة"
              >
                <Edit className="h-4 w-4" />
              </button>
              <button
                onClick={clearAllSessions}
                disabled={sessions.length === 0}
                className="text-muted-foreground hover:text-destructive transition-colors p-2 rounded-lg hover:bg-accent disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:text-muted-foreground"
                title={
                  sessions.length > 0
                    ? "حذف السجل بالكامل"
                    : "لا يوجد سجلات للمسح"
                }
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="px-4 pb-4 font-medium text-sm text-muted-foreground text-right">
            سجل المحادثات
          </div>

          <div className="flex-1 overflow-y-auto px-2 pb-2 min-w-0">
            {sessions.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center mt-10">
                لا يوجد سجل
              </p>
            ) : (
              sessions.map((session) => (
                <div
                  key={session.id}
                  onClick={() => loadSession(session)}
                  className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer mb-1 transition-colors text-sm group ${
                    currentSessionId === session.id
                      ? "bg-accent text-accent-foreground font-medium"
                      : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
                  }`}
                >
                  <div className="truncate flex-1 text-left">
                    {session.title}
                  </div>
                  <button
                    onClick={(e) => deleteSession(e, session.id)}
                    className="opacity-0 group-hover:opacity-100 hover:text-red-500 transition-all p-1"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col relative min-w-0 h-full">
        {/* OVERLAY: Click content to close history (Desktop & Mobile) */}
        {showHistory && (
          <div
            className="absolute inset-0 z-40 bg-black/5 cursor-pointer"
            onClick={() => setShowHistory(false)}
            title="Close History"
          />
        )}

        {/* Mobile Header */}
        <div className="md:hidden sticky top-0 z-10 flex items-center p-4 bg-background/80 backdrop-blur-sm border-b border-border justify-between">
          <span className="font-medium">الوضع الذكي</span>
          <button
            onClick={() => setShowHistory(!showHistory)}
            className="p-2 -mr-2 text-muted-foreground"
          >
            <Menu className="h-6 w-6" />
          </button>
        </div>

        {/* Chat Scroll Area */}
        <div
          className="flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:'none']"
          onScroll={handleScroll}
        >
          {!chatStarted ? (
            <div className="flex min-h-full flex-col items-center justify-center p-4">
              <div className="mb-8 text-center animate-fade-in">
                <h1 className="mb-3 text-4xl font-medium text-foreground tracking-tight">
                  مرحباً بك في المساعد الذكي
                </h1>
                <p className="text-lg text-muted-foreground">
                  اطرح أسئلة دقيقة للحصول على إجابات أفضل
                </p>
              </div>

              <div className="w-full max-w-2xl animate-fade-in-up">
                <InputBox
                  centered={true}
                  question={question}
                  setQuestion={setQuestion}
                  handleSend={handleSend}
                  handleUpload={handleUpload}
                  fileInputRef={fileInputRef}
                  textAreaRef={textAreaRef}
                  startListening={startListening}
                  stopListening={stopListening}
                  isListening={isListening}
                  isLoading={loading}
                  selectedFile={selectedFile}
                  clearFile={clearFile}
                  showIntroGlow={showIntroGlow} // Pass the animation state
                />

                <div className="mt-8 flex flex-col gap-2">
                  {SUGGESTIONS.map((s, i) => (
                    <button
                      key={i}
                      onClick={() => handleSend(s.text)}
                      className="group flex items-center gap-3 rounded-lg p-2 text-left text-sm text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
                    >
                      <span className="text-muted-foreground/70 group-hover:text-foreground">
                        {s.icon}
                      </span>
                      {s.text}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="mx-auto w-full max-w-4xl p-4 md:p-8 pb-32">
              {messages.map((msg, idx) => (
                <div key={idx} className="mb-8 animate-fade-in">
                  <div
                    className={`mb-2 flex items-center gap-3 ${
                      msg.sender === "user" ? "flex-row-reverse" : ""
                    }`}
                  >
                    {msg.sender === "user" ? (
                      <div className="text-lg font-medium text-foreground">
                        أنت
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-primary ring-1 ring-primary/20">
                          <Sparkles className="h-3 w-3" />
                        </div>
                        <span className="text-lg font-medium text-foreground">
                          المساعد الذكي
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Message Content Bubble */}
                  <div
                    className={`flex w-full ${
                      msg.sender === "user" ? "justify-end" : "justify-start"
                    }`}
                  >
                    <div
                      className={`
                        max-w-[85%] leading-relaxed whitespace-pre-wrap
                        ${
                          msg.sender === "user"
                            ? "bg-muted/50 p-4 rounded-2xl rounded-tr-none text-foreground/90 border border-border/50"
                            : "pl-0 text-foreground/90"
                        }
                      `}
                    >
                      {msg.sender === "ai"
                        ? renderMessageContent(msg.text)
                        : msg.text}
                    </div>
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex items-center gap-3 text-muted-foreground animate-pulse">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  جاري التفكير...
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Floating Scroll to Bottom Button */}
        {showScrollButton && (
          <button
            onClick={scrollToBottom}
            className="absolute bottom-55 left-1/2 -translate-x-1/2 z-20 p-2 rounded-full bg-secondary/80 text-secondary-foreground border border-border shadow-sm transition-all cursor-pointer"
            title="Go to bottom"
          >
            <ArrowDown className="h-4 w-4" />
          </button>
        )}

        {/* Floating Input (Fixed at Bottom of Chat Area) */}
        {chatStarted && (
          <div className="sticky bottom-0 z-10 w-full bg-gradient-to-t from-background via-background to-transparent pb-6 pt-10">
            <div className="px-4">
              <InputBox
                centered={false}
                question={question}
                setQuestion={setQuestion}
                handleSend={handleSend}
                handleUpload={handleUpload}
                fileInputRef={fileInputRef}
                textAreaRef={textAreaRef}
                startListening={startListening}
                stopListening={stopListening}
                isListening={isListening}
                isLoading={loading}
                selectedFile={selectedFile}
                clearFile={clearFile}
                showIntroGlow={false} // Never show glow on bottom input, only on the centered one
                onStop={handleStop}
              />
              <div className="mt-2 text-center text-xs text-muted-foreground">
                قد ترتكب تقنيات الذكاء الاصطناعي أخطاءً، لذا يُرجى التحقق من
                المعلومات الهامة قبل الاعتماد عليها.
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AiMode;
