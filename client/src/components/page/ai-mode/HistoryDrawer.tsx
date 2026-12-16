import { ChevronLeft, Edit, Loader2, Trash2 } from "lucide-react";

interface HistoryDrawerProps {
  sessions: any;
  currentSessionId: any;
  showHistory: any;
  setShowHistory: any;
  startNewChat: any;
  clearAllSessions: any;
  loadSession: any;
  deleteSession: any;
}

export function HistoryDrawer({
  sessions,
  currentSessionId,
  showHistory,
  setShowHistory,
  startNewChat,
  clearAllSessions,
  loadSession,
  deleteSession,
}: HistoryDrawerProps) {
  return (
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
  );
}
