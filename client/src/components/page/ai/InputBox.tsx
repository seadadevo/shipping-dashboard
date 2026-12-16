import { useEffect } from "react";
import { X, Plus, Mic, StopCircle, Send } from "lucide-react";

// --- Component: InputBox ---
export const InputBox = ({
  question,
  setQuestion,
  handleSend,
  handleUpload,
  fileInputRef,
  centered = false,
  startListening,
  stopListening,
  isListening,
  isLoading, // Changed from isUploading
  selectedFile,
  clearFile,
  showIntroGlow = false,
  textAreaRef,
  onStop,
}: {
  question: string;
  setQuestion: (val: string) => void;
  handleSend: (text?: string) => void;
  handleUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  centered?: boolean;
  startListening: () => void;
  stopListening: () => void;
  isListening: boolean;
  isLoading: boolean;
  selectedFile?: File | null;
  clearFile?: () => void;
  showIntroGlow?: boolean;
  textAreaRef: React.RefObject<HTMLTextAreaElement | null>;
  onStop?: () => void;
}) => {
  useEffect(() => {
    if (centered) {
      textAreaRef.current?.focus();
    }
  }, [centered, textAreaRef]);

  return (
    <div
      className={`relative w-full transition-all duration-500 ease-in-out ${
        centered ? "max-w-2xl" : "max-w-4xl mx-auto"
      }`}
    >
      {/* 
         ANIMATION LAYERS (Only visible if showIntroGlow is true) 
      */}
      {showIntroGlow && (
        <>
          <div className="absolute -inset-[3px] rounded-2xl opacity-100 overflow-hidden pointer-events-none z-0">
            <div className="absolute inset-[-100%] w-[300%] h-[300%] bg-[conic-gradient(from_0deg,transparent_0_300deg,#4285F4_320deg,#EA4335_335deg,#FBBC04_350deg,#34A853_360deg)] animate-[spin_4s_linear_infinite]" />
          </div>
          <div className="absolute -inset-[3px] rounded-2xl opacity-60 blur-md overflow-hidden pointer-events-none z-0">
            <div className="absolute inset-[-100%] w-[300%] h-[300%] bg-[conic-gradient(from_0deg,transparent_0_300deg,#4285F4_320deg,#EA4335_335deg,#FBBC04_350deg,#34A853_360deg)] animate-[spin_4s_linear_infinite]" />
          </div>
        </>
      )}

      {/* Actual Input Container */}
      <div
        className={`
        relative flex flex-col gap-2 rounded-2xl border bg-card p-2 shadow-sm transition-all z-10
        ${
          !showIntroGlow
            ? "border-border focus-within:border-ring focus-within:ring-1 focus-within:ring-ring"
            : "border-transparent"
        }
        ${centered ? "min-h-[120px]" : "min-h-[60px]"}
        ${isListening ? "ring-2 ring-red-500/50 border-red-500/50" : ""}
      `}
      >
        <div className="absolute inset-0 bg-card rounded-2xl -z-10" />

        {/* Pending File Chip */}
        {selectedFile && (
          <div className="mx-2 mt-2 flex items-center gap-2 w-fit bg-accent/50 px-3 py-1 rounded-lg border border-border">
            <span className="text-xs text-foreground font-medium truncate max-w-[200px]">
              {selectedFile.name}
            </span>
            <button
              onClick={clearFile}
              className="text-muted-foreground hover:text-red-500 transition-colors"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        )}

        <textarea
          ref={textAreaRef}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          disabled={false}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              if (question.trim() || selectedFile) {
                handleSend();
              }
            }
          }}
          placeholder={
            isLoading
              ? "Speaking with AI..."
              : isListening
              ? "جاري الاستماع..."
              : "Ask anything... | اسأل أي شيء"
          }
          dir="auto"
          className={`w-full resize-none bg-transparent p-3 text-lg text-foreground placeholder:text-muted-foreground focus:outline-none`}
          style={{ minHeight: centered ? "80px" : "40px" }}
        />

        <div className="flex items-center justify-between px-2 pb-1">
          <div className="flex items-center gap-2">
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isLoading}
              className="flex items-center gap-1 rounded-full p-2 text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors disabled:opacity-50"
            >
              <Plus className="h-5 w-5" />
              <span className="text-sm font-medium">إرفاق ملف</span>
            </button>
            <input
              type="file"
              ref={fileInputRef}
              className="hidden"
              accept=".txt,.csv,.pdf,.jpg,.jpeg,.png,.webp"
              onChange={handleUpload}
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={isListening ? stopListening : startListening}
              disabled={isLoading}
              className={`rounded-full p-2 transition-all duration-200 ${
                isListening
                  ? "bg-red-500 text-white animate-pulse"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              } ${isLoading ? "opacity-50 cursor-not-allowed" : ""}`}
              title={isListening ? "إيقاف الاستماع" : "ابدأ التحدث"}
            >
              {isListening ? (
                <StopCircle className="h-5 w-5" />
              ) : (
                <Mic className="h-5 w-5" />
              )}
            </button>

            <button
              onClick={isLoading ? onStop : () => handleSend()}
              disabled={!question.trim() && !selectedFile && !isLoading}
              className={`rounded-full p-2 transition-all ${
                isLoading
                  ? "bg-red-500 text-white hover:bg-red-600 animate-pulse"
                  : question.trim() || selectedFile
                  ? "bg-primary text-primary-foreground hover:opacity-90"
                  : "bg-muted text-muted-foreground cursor-not-allowed"
              }`}
              title={isLoading ? "إيقاف التوليد" : "إرسال"}
            >
              {isLoading ? (
                <div className="h-5 w-5 flex items-center justify-center">
                  <div className="h-3 w-3 bg-white rounded-[2px]" />
                </div>
              ) : (
                <Send className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
