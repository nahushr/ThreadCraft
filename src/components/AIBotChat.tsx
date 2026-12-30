import { useEffect, useMemo, useRef, useState, type CSSProperties, type JSX } from "react";
import { SelectInput } from "@simplishelf/polyform";
import { ChatThread } from "../ThreadedDiscussion";
import type {
  ThreadCraftChatModel,
  ThreadCraftComment,
  ThreadCraftData,
  ThreadCraftSubmitPayload,
} from "../types";
import styles from "./AIBotChat.module.scss";

export interface AIBotChatModelOption extends ThreadCraftChatModel {
  contextWindow?: number;
  outputTokenLimit?: number;
}

export interface AIBotChatProviderOption {
  id: string;
  label: string;
  models?: AIBotChatModelOption[];
  requiresApiKey?: boolean;
}

export interface AIBotChatRateLimits {
  remainingRequests?: number;
  limitRequests?: number;
  remainingTokens?: number;
  limitTokens?: number;
  promptTokens?: number;
  completionTokens?: number;
  totalTokens?: number;
}

export interface AIBotChatSession {
  id: string;
  title: string;
  updatedAt: string;
  provider?: string;
  model?: string;
  comments: ThreadCraftComment[];
}

export interface AIBotChatSendRequest {
  sessionId: string;
  provider: string;
  model: string;
  text: string;
  history: Array<{ role: "user" | "assistant"; content: string }>;
}

export interface AIBotChatSendResult {
  text: string;
  rateLimits?: AIBotChatRateLimits;
}

export interface AIBotChatProps {
  initialSessions: readonly AIBotChatSession[];
  providers: readonly AIBotChatProviderOption[];
  defaultProvider?: string;
  defaultModel?: string;
  currentUser?: string;
  subtitle?: string;
  inputPlaceholder?: string;
  submitButtonLabel?: string;
  onLoadModels?: (providerId: string) => Promise<AIBotChatModelOption[]>;
  onSendMessage: (request: AIBotChatSendRequest) => Promise<AIBotChatSendResult>;
  className?: string;
  style?: CSSProperties;
}

const formatShortTime = (iso: string): string => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
};

const estimateTokens = (comments: readonly ThreadCraftComment[]): number =>
  Math.max(
    1,
    Math.round(
      comments.reduce(
        (sum, comment) => sum + (comment.text ?? comment.body ?? "").length,
        0,
      ) / 3.8,
    ),
  );

const IconPlus = () => (
  <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);

const IconSidebar = () => (
  <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <line x1="9" y1="3" x2="9" y2="21" />
  </svg>
);

const IconChatBubble = () => (
  <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
  </svg>
);

const IconPencil = () => (
  <svg aria-hidden="true" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
  </svg>
);

const IconTrash = () => (
  <svg aria-hidden="true" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
    <path d="M10 11v6" />
    <path d="M14 11v6" />
  </svg>
);

const IconRefresh = () => (
  <svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="23 4 23 10 17 10" />
    <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
  </svg>
);

export function AIBotChat({
  initialSessions,
  providers,
  defaultProvider,
  defaultModel,
  currentUser = "Alex Morgan",
  subtitle = "Preview responses are available immediately. Add a provider key and load models for live replies.",
  inputPlaceholder = "Ask the assistant…",
  submitButtonLabel = "Send",
  onLoadModels,
  onSendMessage,
  className,
  style,
}: Readonly<AIBotChatProps>): JSX.Element {
  const [sessions, setSessions] = useState<AIBotChatSession[]>(() =>
    initialSessions.map((session) => ({ ...session, comments: [...session.comments] })),
  );
  const [activeSessionId, setActiveSessionId] = useState<string>(initialSessions[0]?.id ?? "");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState("");
  const renameInputRef = useRef<HTMLInputElement | null>(null);
  const [providerId, setProviderId] = useState<string>(
    defaultProvider ?? providers[0]?.id ?? "",
  );
  const [modelsByProvider, setModelsByProvider] = useState<Record<string, AIBotChatModelOption[]>>(
    () =>
      Object.fromEntries(
        providers.map((provider) => [provider.id, [...(provider.models ?? [])]]),
      ),
  );
  const [selectedModel, setSelectedModel] = useState<string>(defaultModel ?? "");
  const [loadingModels, setLoadingModels] = useState(false);
  const [sending, setSending] = useState(false);
  const [usageOpen, setUsageOpen] = useState(false);
  const [usageStats, setUsageStats] = useState<Record<string, { requests: number; tokens: number }>>({});

  useEffect(() => {
    if (renamingId) renameInputRef.current?.focus();
  }, [renamingId]);

  const activeSession = sessions.find((s) => s.id === activeSessionId) ?? sessions[0];
  const activeProvider = providers.find((p) => p.id === providerId) ?? providers[0];
  const activeModels = modelsByProvider[providerId] ?? [];
  const activeModelMeta = activeModels.find((m) => m.id === selectedModel);
  const contextLimit = activeModelMeta?.contextWindow ?? 131000;
  const usedTokens = estimateTokens(activeSession?.comments ?? []);
  const contextPercent = Math.min(100, (usedTokens / contextLimit) * 100);

  const threadData = useMemo<ThreadCraftData>(
    () => ({
      id: activeSession?.id ?? "ai-chat",
      kind: "chat",
      title: activeSession?.title ?? "New conversation",
      body: subtitle,
      comments: activeSession?.comments ?? [],
      hasMore: false,
      authorTypeStyles: {
        user: {
          label: "You",
          color: "#ffffff",
          backgroundColor: "#087d70",
          borderColor: "#087d70",
          cardColor: "#087d70",
          cardBorderColor: "#066a60",
          cardTextColor: "#ffffff",
          avatarBackgroundColor: "#f7e3d4",
          avatarTextColor: "#7a4424",
          avatarBorderColor: "#ffffff",
        },
        assistant: {
          label: "AI",
          color: "#087d70",
          backgroundColor: "#eef8f3",
          borderColor: "#c6e2d5",
          cardColor: "#ffffff",
          cardBorderColor: "#dce9df",
          cardTextColor: "#173e2c",
          avatarBackgroundColor: "#f7e9dc",
          avatarTextColor: "#8b5a2b",
          avatarBorderColor: "#ffffff",
        },
      },
    }),
    [activeSession, subtitle],
  );

  const handleCreateSession = () => {
    const newSession: AIBotChatSession = {
      id: `session-${Date.now()}`,
      title: "New conversation",
      updatedAt: new Date().toISOString(),
      provider: providerId,
      model: selectedModel,
      comments: [],
    };
    setSessions((prev) => [newSession, ...prev]);
    setActiveSessionId(newSession.id);
  };

  const handleDeleteSession = (id: string) => {
    setSessions((prev) => {
      const next = prev.filter((session) => session.id !== id);
      if (id === activeSessionId) {
        setActiveSessionId(next[0]?.id ?? "");
      }
      return next;
    });
  };

  const commitRename = (id: string) => {
    const trimmed = renameDraft.trim();
    if (trimmed) {
      setSessions((prev) =>
        prev.map((session) => (session.id === id ? { ...session, title: trimmed } : session)),
      );
    }
    setRenamingId(null);
  };

  const handleRefreshModels = async () => {
    if (!onLoadModels || !providerId) return;
    setLoadingModels(true);
    try {
      const loaded = await onLoadModels(providerId);
      setModelsByProvider((prev) => ({ ...prev, [providerId]: loaded }));
      if (loaded.length > 0 && !loaded.some((m) => m.id === selectedModel)) {
        setSelectedModel(loaded[0].id);
      }
    } finally {
      setLoadingModels(false);
    }
  };

  const handleSubmit = async (payload: ThreadCraftSubmitPayload) => {
    if (!activeSession) return;
    const now = new Date().toISOString();
    const userMessage: ThreadCraftComment = {
      id: `u-${Date.now()}`,
      author: currentUser,
      authorType: "user",
      isMine: true,
      text: payload.text,
      createdAt: now,
    };

    const history = [
      ...activeSession.comments.map((comment) => ({
        role: (comment.isMine || comment.authorType === "user" ? "user" : "assistant") as
          | "user"
          | "assistant",
        content: comment.text ?? comment.body ?? "",
      })),
      { role: "user" as const, content: payload.text },
    ];

    setSessions((prev) =>
      prev.map((session) =>
        session.id === activeSession.id
          ? {
              ...session,
              updatedAt: now,
              comments: [...session.comments, userMessage],
            }
          : session,
      ),
    );

    setSending(true);
    try {
      const result = await onSendMessage({
        sessionId: activeSession.id,
        provider: providerId,
        model: selectedModel || activeProvider?.label || "preview",
        text: payload.text,
        history,
      });

      const assistantMessage: ThreadCraftComment = {
        id: `a-${Date.now()}`,
        author: "Operations assistant",
        authorType: "assistant",
        text: result.text,
        createdAt: new Date().toISOString(),
      };

      setSessions((prev) =>
        prev.map((session) =>
          session.id === activeSession.id
            ? {
                ...session,
                updatedAt: assistantMessage.createdAt ?? now,
                comments: [...session.comments, assistantMessage],
              }
            : session,
        ),
      );

      const key = `${activeProvider?.label ?? providerId} · ${selectedModel || "preview"}`;
      setUsageStats((prev) => ({
        ...prev,
        [key]: {
          requests: (prev[key]?.requests ?? 0) + 1,
          tokens:
            (prev[key]?.tokens ?? 0) +
            (result.rateLimits?.totalTokens ?? Math.round((payload.text.length + result.text.length) / 3.8)),
        },
      }));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className={[styles.workspace, className].filter(Boolean).join(" ")} style={style}>
      {sidebarOpen && (
        <aside className={styles.sidebar} aria-label="Chat history">
          <div className={styles.sidebarHeader}>
            <button type="button" className={styles.newChatBtn} onClick={handleCreateSession}>
              <IconPlus />
              <span>New chat</span>
            </button>
            <button
              type="button"
              className={styles.iconBtn}
              aria-label="Hide sidebar"
              onClick={() => setSidebarOpen(false)}
            >
              <IconSidebar />
            </button>
          </div>

          <div className={styles.historyHeading}>Chat History ({sessions.length})</div>

          <div className={styles.historyList}>
            {sessions.map((session) => {
              const isActive = session.id === activeSession?.id;
              return (
                <div
                  key={session.id}
                  className={`${styles.sessionItem} ${isActive ? styles.isActive : ""}`}
                >
                  <span className={styles.sessionIcon}>
                    <IconChatBubble />
                  </span>
                  {renamingId === session.id ? (
                    <input
                      ref={renameInputRef}
                      className={styles.renameInput}
                      value={renameDraft}
                      onChange={(e) => setRenameDraft(e.target.value)}
                      onBlur={() => commitRename(session.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") commitRename(session.id);
                        if (e.key === "Escape") setRenamingId(null);
                      }}
                    />
                  ) : (
                    <button
                      type="button"
                      className={styles.sessionCopy}
                      onClick={() => setActiveSessionId(session.id)}
                    >
                      <span className={styles.sessionTitle}>{session.title}</span>
                      <span className={styles.sessionMeta}>
                        {session.comments.length} msgs · {formatShortTime(session.updatedAt)}
                      </span>
                    </button>
                  )}
                  <div className={styles.sessionActions}>
                    <button
                      type="button"
                      className={styles.sessionActionBtn}
                      aria-label={`Rename ${session.title}`}
                      onClick={() => {
                        setRenamingId(session.id);
                        setRenameDraft(session.title);
                      }}
                    >
                      <IconPencil />
                    </button>
                    <button
                      type="button"
                      className={styles.sessionActionBtn}
                      aria-label={`Delete ${session.title}`}
                      onClick={() => handleDeleteSession(session.id)}
                    >
                      <IconTrash />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className={styles.providerFooter}>
            <div className={styles.fieldGroup}>
              <div className={styles.fieldHeader}>
                <label htmlFor="tc-ai-provider">Provider</label>
              </div>
              <SelectInput
                id="tc-ai-provider"
                size="small"
                fullWidth
                value={providerId}
                options={providers.map((provider) => ({
                  value: provider.id,
                  label: provider.label,
                }))}
                onChange={(e) => {
                  setProviderId(String(e.target.value));
                  setSelectedModel("");
                }}
              />
            </div>

            <div className={styles.fieldGroup}>
              <div className={styles.fieldHeader}>
                <label htmlFor="tc-ai-model">Model</label>
                {onLoadModels && (
                  <button
                    type="button"
                    className={styles.refreshBtn}
                    disabled={loadingModels}
                    onClick={() => void handleRefreshModels()}
                  >
                    <IconRefresh />
                    <span>{loadingModels ? "Loading…" : "Refresh"}</span>
                  </button>
                )}
              </div>
              <SelectInput
                id="tc-ai-model"
                size="small"
                fullWidth
                placeholder="Select a model"
                value={selectedModel}
                options={activeModels.map((model) => ({
                  value: model.id,
                  label: model.label ?? model.id,
                }))}
                onChange={(e) => setSelectedModel(String(e.target.value))}
              />
              {activeProvider?.requiresApiKey && activeModels.length === 0 && (
                <p className={styles.hintWarn}>
                  Enter a {activeProvider.label} API key first.
                </p>
              )}
            </div>
          </div>
        </aside>
      )}

      <div className={styles.main}>
        <header className={styles.topbar}>
          <div className={styles.topbarLeft}>
            {!sidebarOpen && (
              <button
                type="button"
                className={styles.iconBtn}
                aria-label="Show sidebar"
                onClick={() => setSidebarOpen(true)}
              >
                <IconSidebar />
              </button>
            )}
            <span>{activeProvider?.label ?? "Assistant"}</span>
          </div>

          <div className={styles.topbarRight}>
            <div className={styles.meterPill}>
              <strong>Context</strong>
              <span className={styles.progressTrack}>
                <span className={styles.progressFill} style={{ width: `${contextPercent}%` }} />
              </span>
              <span>
                ~{usedTokens} / {Math.round(contextLimit / 1000)}K
              </span>
            </div>
            <button type="button" className={styles.usageBtn} onClick={() => setUsageOpen(true)}>
              Usage <span>View details</span>
            </button>
          </div>
        </header>

        <div className={styles.threadArea}>
          <ChatThread
            data={threadData}
            currentUser={currentUser}
            showHeader={false}
            showStreamHeading={false}
            allowReplies={false}
            allowReactions={false}
            allowEmoji={false}
            allowAttachments={false}
            controlledComments
            typingIndicator={sending}
            inputPlaceholder={inputPlaceholder}
            submitButtonLabel={submitButtonLabel}
            onSubmitComment={handleSubmit}
          />
        </div>
      </div>

      {usageOpen && (
        <dialog
          open
          className={styles.usageOverlay}
          aria-label="Model usage"
          onCancel={() => setUsageOpen(false)}
          onClick={(event) => {
            if (event.target === event.currentTarget) setUsageOpen(false);
          }}
        >
          <div className={styles.usageModal}>
            <div className={styles.usageModalHeader}>
              <h3>Model Usage</h3>
              <button
                type="button"
                className={styles.iconBtn}
                aria-label="Close usage dialog"
                onClick={() => setUsageOpen(false)}
              >
                ×
              </button>
            </div>
            <div className={styles.usageModalBody}>
              {Object.keys(usageStats).length === 0 ? (
                <p style={{ margin: 0, color: "#6b8075" }}>
                  No live requests sent yet. Send a message to track token usage.
                </p>
              ) : (
                Object.entries(usageStats).map(([key, stat]) => (
                  <div className={styles.usageRow} key={key}>
                    <strong>{key}</strong>
                    <span>
                      {stat.requests} req · ~{stat.tokens} tokens
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </dialog>
      )}
    </div>
  );
}

export default AIBotChat;
