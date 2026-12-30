import { useEffect, useMemo, useRef, useState, type CSSProperties, type JSX } from "react";
import { SelectInput } from "@simplishelf/polyform";
import { ChatThread } from "../ThreadedDiscussion";
import { renderRichMessage } from "../utils/renderRichMessage";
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

const estimateTokensForText = (text: string): number =>
  Math.max(1, Math.round(text.length / 3.8));

interface AIBotChatUsageRow {
  provider: string;
  model: string;
  requests: number;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  lastTotalTokens?: number;
  remainingRequests?: number;
  limitRequests?: number;
  remainingTokens?: number;
  limitTokens?: number;
}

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
  const [telemetryOpen, setTelemetryOpen] = useState(false);
  const [telemetryTab, setTelemetryTab] = useState<"context" | "usage">("context");
  const [usageStats, setUsageStats] = useState<Record<string, AIBotChatUsageRow>>({});

  useEffect(() => {
    if (renamingId) renameInputRef.current?.focus();
  }, [renamingId]);

  const activeSession = sessions.find((s) => s.id === activeSessionId) ?? sessions[0];
  const activeProvider = providers.find((p) => p.id === providerId) ?? providers[0];
  const activeModels = modelsByProvider[providerId] ?? [];
  const activeModelMeta = activeModels.find((m) => m.id === selectedModel);
  const contextLimit = activeModelMeta?.contextWindow ?? 131072;

  const tokenBreakdown = useMemo(() => {
    let userTokens = 0;
    let assistantTokens = 0;
    let overheadTokens = 0;
    let userCount = 0;
    let assistantCount = 0;
    for (const comment of activeSession?.comments ?? []) {
      const tok = estimateTokensForText(comment.text ?? comment.body ?? "");
      overheadTokens += 6;
      if (comment.authorType === "user") {
        userTokens += tok;
        userCount += 1;
      } else {
        assistantTokens += tok;
        assistantCount += 1;
      }
    }
    const total = userTokens + assistantTokens + overheadTokens;
    return { userTokens, assistantTokens, overheadTokens, userCount, assistantCount, total };
  }, [activeSession?.comments]);

  const usedTokens = tokenBreakdown.total;
  const contextPercent = Math.min(100, Math.round((usedTokens / contextLimit) * 1000) / 10);
  const allUsageRows = Object.values(usageStats);
  const sessionTotalRequests = allUsageRows.reduce((sum, r) => sum + r.requests, 0);
  const sessionTotalTokens = allUsageRows.reduce((sum, r) => sum + r.totalTokens, 0);
  const activeUsageKey = `${activeProvider?.label ?? providerId}:${selectedModel || "preview"}`;
  const activeModelUsage = usageStats[activeUsageKey];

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

      const providerLabel = activeProvider?.label ?? providerId;
      const modelLabel = selectedModel || "preview";
      const key = `${providerLabel}:${modelLabel}`;
      const fallbackPrompt = estimateTokensForText(payload.text);
      const fallbackCompletion = estimateTokensForText(result.text);
      const promptTokens = result.rateLimits?.promptTokens ?? fallbackPrompt;
      const completionTokens = result.rateLimits?.completionTokens ?? fallbackCompletion;
      const totalTokens = result.rateLimits?.totalTokens ?? promptTokens + completionTokens;
      setUsageStats((prev) => {
        const current = prev[key];
        return {
          ...prev,
          [key]: {
            provider: providerLabel,
            model: modelLabel,
            requests: (current?.requests ?? 0) + 1,
            promptTokens: (current?.promptTokens ?? 0) + promptTokens,
            completionTokens: (current?.completionTokens ?? 0) + completionTokens,
            totalTokens: (current?.totalTokens ?? 0) + totalTokens,
            lastTotalTokens: totalTokens,
            remainingRequests: result.rateLimits?.remainingRequests ?? current?.remainingRequests,
            limitRequests: result.rateLimits?.limitRequests ?? current?.limitRequests,
            remainingTokens: result.rateLimits?.remainingTokens ?? current?.remainingTokens,
            limitTokens: result.rateLimits?.limitTokens ?? current?.limitTokens,
          },
        };
      });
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
            <button
              type="button"
              className={styles.meterPill}
              title="Click to inspect full context window breakdown"
              onClick={() => {
                setTelemetryTab("context");
                setTelemetryOpen(true);
              }}
            >
              <strong>Context</strong>
              <span className={styles.progressTrack}>
                <span className={styles.progressFill} style={{ width: `${Math.max(usedTokens > 0 ? 2 : 0, contextPercent)}%` }} />
              </span>
              <span className={styles.meterValue}>
                ~{usedTokens.toLocaleString()} / {contextLimit >= 1000 ? `${Math.round(contextLimit / 1000)}K` : contextLimit}
              </span>
            </button>
            <button
              type="button"
              className={styles.usageBtn}
              title="Click to inspect detailed token usage & per-model limits"
              onClick={() => {
                setTelemetryTab("usage");
                setTelemetryOpen(true);
              }}
            >
              Usage{" "}
              <span>
                {activeModelUsage
                  ? `${activeModelUsage.totalTokens.toLocaleString()} tok · ${activeModelUsage.requests} req`
                  : activeModelMeta?.outputTokenLimit
                    ? `In ${Math.round(contextLimit / 1000)}K · Out ${Math.round(activeModelMeta.outputTokenLimit / 1000)}K`
                    : "View details"}
              </span>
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
            renderCommentBody={(comment) =>
              renderRichMessage(comment.text ?? comment.body ?? "")
            }
            onSubmitComment={handleSubmit}
          />
        </div>
      </div>

      {telemetryOpen && (() => {
        const remainingCapacity = Math.max(0, contextLimit - tokenBreakdown.total);
        const userPct = Math.min(100, (tokenBreakdown.userTokens / contextLimit) * 100);
        const assistantPct = Math.min(100, (tokenBreakdown.assistantTokens / contextLimit) * 100);
        const overheadPct = Math.min(100, (tokenBreakdown.overheadTokens / contextLimit) * 100);

        return (
          <dialog
            open
            className={styles.usageOverlay}
            aria-label="Context and token usage"
            onCancel={() => setTelemetryOpen(false)}
            onClick={(e) => {
              if (e.target === e.currentTarget) setTelemetryOpen(false);
            }}
          >
            <div className={styles.telemetryModal}>
              <div className={styles.usageModalHeader}>
                <h3>Context &amp; token usage</h3>
                <button
                  type="button"
                  className={styles.iconBtn}
                  aria-label="Close context and usage dialog"
                  onClick={() => setTelemetryOpen(false)}
                >
                  ×
                </button>
              </div>

              <div className={styles.modalTabs} role="tablist" aria-label="Context and usage details">
                <button
                  type="button"
                  role="tab"
                  aria-selected={telemetryTab === "context"}
                  className={[
                    styles.modalTab,
                    telemetryTab === "context" ? styles.modalTabActive : "",
                  ].filter(Boolean).join(" ")}
                  onClick={() => setTelemetryTab("context")}
                >
                  <span>Context breakdown</span>
                  <span className={styles.modalTabCount}>{contextPercent}%</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={telemetryTab === "usage"}
                  className={[
                    styles.modalTab,
                    telemetryTab === "usage" ? styles.modalTabActive : "",
                  ].filter(Boolean).join(" ")}
                  onClick={() => setTelemetryTab("usage")}
                >
                  <span>Usage &amp; limits</span>
                  <span className={styles.modalTabCount}>{sessionTotalRequests}</span>
                </button>
              </div>

              <div className={styles.telemetryModalBody}>
                {telemetryTab === "context" ? (
                  <>
                    <div className={styles.contextSummaryHeader}>
                      <div>
                        <div className={styles.contextTitle}>
                          {activeProvider?.label ?? providerId} · {selectedModel || "No model selected"}
                        </div>
                        <div className={styles.contextSubtitle}>
                          Estimated tokens synced into the next prompt ({activeSession?.comments.length ?? 0} messages)
                        </div>
                      </div>
                      <div className={styles.contextTotal}>
                        ~{tokenBreakdown.total.toLocaleString()} / {contextLimit.toLocaleString()} tokens
                      </div>
                    </div>

                    <div className={styles.stackedBar} aria-label="Token breakdown bar">
                      <div
                        className={styles.stackedBarSegment}
                        style={{
                          width: `${Math.max(userPct, tokenBreakdown.userTokens > 0 ? 1.5 : 0)}%`,
                          background: "#087d70",
                        }}
                        title="User input"
                      />
                      <div
                        className={styles.stackedBarSegment}
                        style={{
                          width: `${Math.max(assistantPct, tokenBreakdown.assistantTokens > 0 ? 1.5 : 0)}%`,
                          background: "#2563eb",
                        }}
                        title="Assistant replies"
                      />
                      <div
                        className={styles.stackedBarSegment}
                        style={{
                          width: `${Math.max(overheadPct, tokenBreakdown.overheadTokens > 0 ? 1 : 0)}%`,
                          background: "#d97706",
                        }}
                        title="Role & framing overhead"
                      />
                    </div>

                    <div className={styles.breakdownGrid}>
                      {[
                        { label: "User input", color: "#087d70", value: tokenBreakdown.userTokens, sub: `${tokenBreakdown.userCount} messages` },
                        { label: "Assistant replies", color: "#2563eb", value: tokenBreakdown.assistantTokens, sub: `${tokenBreakdown.assistantCount} messages` },
                        { label: "Role & framing overhead", color: "#d97706", value: tokenBreakdown.overheadTokens, sub: "System & role tags" },
                        { label: "Remaining capacity", color: "#94a3b8", value: remainingCapacity, sub: `${(100 - contextPercent).toFixed(1)}% free` },
                      ].map((item) => (
                        <div className={styles.breakdownCard} key={item.label}>
                          <div className={styles.breakdownLabel}>
                            <span className={styles.breakdownDot} style={{ background: item.color }} />
                            {item.label}
                          </div>
                          <div className={styles.breakdownValue}>
                            {item.value.toLocaleString()} <span>tok</span>
                          </div>
                          <div className={styles.breakdownSub}>{item.sub}</div>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <>
                    <div className={styles.summaryGrid}>
                      <div className={styles.breakdownCard}>
                        <div className={styles.breakdownLabel}>Session requests</div>
                        <div className={styles.breakdownValue}>{sessionTotalRequests.toLocaleString()}</div>
                      </div>
                      <div className={styles.breakdownCard}>
                        <div className={styles.breakdownLabel}>Total tokens used</div>
                        <div className={styles.breakdownValue} style={{ color: "#087d70" }}>
                          {sessionTotalTokens.toLocaleString()}
                        </div>
                      </div>
                      <div className={styles.breakdownCard}>
                        <div className={styles.breakdownLabel}>Models used</div>
                        <div className={styles.breakdownValue}>{allUsageRows.length}</div>
                      </div>
                    </div>

                    {allUsageRows.length === 0 ? (
                      <p className={styles.usageEmpty}>
                        Send a message to capture token usage (prompt, completion, total) for each model.
                      </p>
                    ) : (
                      <div className={styles.usageList}>
                        <span className={styles.usageListHeading}>Usage by model</span>
                        {allUsageRows.map((row) => (
                          <div className={styles.usageModelCard} key={`${row.provider}:${row.model}`}>
                            <div className={styles.usageModelTop}>
                              <strong>
                                {row.provider} · {row.model}
                              </strong>
                              <span className={styles.usageModelTotal}>
                                {row.totalTokens.toLocaleString()} tokens · {row.requests}{" "}
                                {row.requests === 1 ? "request" : "requests"}
                              </span>
                            </div>
                            <div className={styles.usageModelMeta}>
                              <span>
                                Prompt: <strong>{row.promptTokens.toLocaleString()}</strong> tok
                              </span>
                              <span>
                                Completion: <strong>{row.completionTokens.toLocaleString()}</strong> tok
                              </span>
                              {row.lastTotalTokens != null && (
                                <span>
                                  Last turn: <strong>{row.lastTotalTokens.toLocaleString()}</strong> tok
                                </span>
                              )}
                              {row.remainingRequests != null && (
                                <span>
                                  Remaining req: <strong>{row.remainingRequests}/{row.limitRequests ?? "?"}</strong>
                                </span>
                              )}
                              {row.remainingTokens != null && (
                                <span>
                                  Remaining tok: <strong>{row.remainingTokens}/{row.limitTokens ?? "?"}</strong>
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </dialog>
        );
      })()}
    </div>
  );
}

export default AIBotChat;
