import { useEffect, useMemo, useRef, useState, type ChangeEvent, type CSSProperties, type JSX } from "react";
import { EmojiPicker } from "@simplishelf/polyform";
import styles from "./WhatsAppChat.module.scss";

export interface GifPickerItem {
  id: string;
  title: string;
  url: string;
  previewUrl?: string;
}

export interface WhatsAppAttachment {
  name: string;
  url: string;
  mimeType?: string;
}

export interface WhatsAppMessageReplyRef {
  id: string;
  senderName: string;
  text: string;
}

export interface WhatsAppMessage {
  id: string;
  sender: "me" | "them";
  text: string;
  time: string;
  status?: "sent" | "delivered" | "read";
  attachments?: WhatsAppAttachment[];
  replyTo?: WhatsAppMessageReplyRef;
  reactions?: Record<string, number>;
}

export interface WhatsAppContact {
  id: string;
  name: string;
  avatarUrl?: string;
  initials?: string;
  avatarBg?: string;
  online?: boolean;
  lastSeen?: string;
  unreadCount?: number;
  messages: WhatsAppMessage[];
}

export interface WhatsAppChatProps {
  currentUserName?: string;
  currentUserAvatarUrl?: string;
  contacts: readonly WhatsAppContact[];
  onSendMessage?: (
    contactId: string,
    text: string,
    attachments?: WhatsAppAttachment[],
    replyTo?: WhatsAppMessageReplyRef,
  ) => Promise<string | void> | string | void;
  onSearchGifs?: (query: string) => Promise<GifPickerItem[]>;
  className?: string;
  style?: CSSProperties;
}

const QUICK_REACTIONS = ["👍", "❤️", "😂", "😮", "😢", "🙏"];

const SearchIcon = () => (
  <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

const PaperclipIcon = () => (
  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
  </svg>
);

const ReplyIcon = () => (
  <svg aria-hidden="true" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="9 17 4 12 9 7" />
    <path d="M20 18v-2a4 4 0 0 0-4-4H4" />
  </svg>
);

const SendIcon = () => (
  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
    <line x1="22" y1="2" x2="11" y2="13" />
    <polygon points="22 2 15 22 11 13 2 9 22 2" />
  </svg>
);

const DoubleCheckIcon = () => (
  <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="2 13 6 17 14 7" />
    <polyline points="9 13 13 17 21 7" />
  </svg>
);

const VideoIcon = () => (
  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="23 7 16 12 23 17 23 7" />
    <rect x="1" y="5" width="15" height="14" rx="2" />
  </svg>
);

const PhoneIcon = () => (
  <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
  </svg>
);

const nowTime = (): string =>
  new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(new Date());

const getInitials = (name: string, fallback?: string): string =>
  fallback ||
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

const getChatStatus = (isTyping: boolean, contact: WhatsAppContact): string => {
  if (isTyping) return "typing…";
  if (contact.online) return "online";
  return contact.lastSeen ?? "last seen recently";
};

const isImageAttachment = (att: WhatsAppAttachment): boolean =>
  Boolean(att.mimeType?.startsWith("image/")) ||
  /\.(png|jpe?g|gif|webp|avif|svg)(\?|#|$)/i.test(att.url);

const readFileAsAttachment = (file: File): Promise<WhatsAppAttachment> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      resolve({
        name: file.name,
        mimeType: file.type,
        url: typeof reader.result === "string" ? reader.result : "",
      });
    reader.onerror = () => reject(new Error(`Could not read ${file.name}`));
    reader.readAsDataURL(file);
  });

export function WhatsAppChat({
  currentUserName = "Alex Morgan",
  currentUserAvatarUrl,
  contacts: initialContacts,
  onSendMessage,
  onSearchGifs,
  className,
  style,
}: Readonly<WhatsAppChatProps>): JSX.Element {
  const [contacts, setContacts] = useState<WhatsAppContact[]>(() =>
    initialContacts.map((c) => ({ ...c, messages: [...c.messages] })),
  );
  const [activeId, setActiveId] = useState(initialContacts[0]?.id ?? "");
  const [mobileShowChat, setMobileShowChat] = useState(true);
  const [search, setSearch] = useState("");
  const [filterTab, setFilterTab] = useState<"all" | "unread">("all");
  const [draft, setDraft] = useState("");
  const [replyingTo, setReplyingTo] = useState<WhatsAppMessageReplyRef | null>(null);
  const [reactingMsgId, setReactingMsgId] = useState<string | null>(null);
  const [typingContactId, setTypingContactId] = useState<string | null>(null);
  const [gifOpen, setGifOpen] = useState(false);
  const [gifQuery, setGifQuery] = useState("");
  const [gifItems, setGifItems] = useState<GifPickerItem[]>([]);
  const [gifLoading, setGifLoading] = useState(false);
  const [gifError, setGifError] = useState("");
  const [msgSearchOpen, setMsgSearchOpen] = useState(false);
  const [msgSearchQuery, setMsgSearchQuery] = useState("");
  const [activeMatchIdx, setActiveMatchIdx] = useState(0);
  const [visibleCount, setVisibleCount] = useState(60);
  const messagesAreaRef = useRef<HTMLDivElement | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const msgRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    if (!gifOpen || !onSearchGifs) return undefined;
    let active = true;
    const timer = window.setTimeout(() => {
      setGifLoading(true);
      setGifError("");
      void onSearchGifs(gifQuery)
        .then((results) => {
          if (active) setGifItems(results);
        })
        .catch((err: unknown) => {
          if (active) setGifError(err instanceof Error ? err.message : "Could not load GIFs.");
        })
        .finally(() => {
          if (active) setGifLoading(false);
        });
    }, gifQuery.trim() ? 250 : 0);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [gifOpen, gifQuery, onSearchGifs]);

  const unreadChatsCount = useMemo(
    () => contacts.filter((c) => (c.unreadCount ?? 0) > 0).length,
    [contacts],
  );

  const filteredContacts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return contacts.filter((contact) => {
      if (filterTab === "unread" && !(contact.unreadCount && contact.unreadCount > 0)) {
        return false;
      }
      if (!q) return true;
      const lastText = contact.messages.at(-1)?.text ?? "";
      return (
        contact.name.toLowerCase().includes(q) ||
        lastText.toLowerCase().includes(q)
      );
    });
  }, [contacts, filterTab, search]);

  const activeContact = contacts.find((c) => c.id === activeId) ?? contacts[0];

  const normalizedMsgQuery = msgSearchQuery.trim().toLowerCase();
  const matchedMsgIds = useMemo(() => {
    if (!activeContact || !normalizedMsgQuery) return [];
    const hits: string[] = [];
    for (const msg of activeContact.messages) {
      if (msg.text.toLowerCase().includes(normalizedMsgQuery)) {
        hits.push(msg.id);
      }
    }
    return hits;
  }, [activeContact, normalizedMsgQuery]);

  const displayedMessages = useMemo(() => {
    if (!activeContact) return [];
    if (normalizedMsgQuery && matchedMsgIds.length > 0) {
      const targetId = matchedMsgIds[activeMatchIdx] ?? matchedMsgIds[0];
      const targetIndex = activeContact.messages.findIndex((m) => m.id === targetId);
      const start = Math.max(0, Math.min(targetIndex - 20, activeContact.messages.length - visibleCount));
      return activeContact.messages.slice(start);
    }
    return activeContact.messages.slice(-visibleCount);
  }, [activeContact, activeMatchIdx, matchedMsgIds, normalizedMsgQuery, visibleCount]);

  const hiddenOlderCount = activeContact
    ? Math.max(0, activeContact.messages.length - displayedMessages.length)
    : 0;

  useEffect(() => {
    if (!normalizedMsgQuery && messagesAreaRef.current) {
      messagesAreaRef.current.scrollTop = messagesAreaRef.current.scrollHeight;
    }
  }, [activeContact?.messages.length, typingContactId, normalizedMsgQuery]);

  useEffect(() => {
    if (!matchedMsgIds.length || !messagesAreaRef.current) return;
    const clampedIdx = Math.min(activeMatchIdx, matchedMsgIds.length - 1);
    const id = matchedMsgIds[clampedIdx];
    const el = msgRefs.current[id];
    const container = messagesAreaRef.current;
    if (el) {
      container.scrollTop = Math.max(0, el.offsetTop - container.clientHeight / 2 + el.clientHeight / 2);
    }
  }, [activeMatchIdx, matchedMsgIds]);

  const renderHighlighted = (text: string, msgId: string) => {
    if (!normalizedMsgQuery) return text;
    const lower = text.toLowerCase();
    const parts: JSX.Element[] = [];
    let cursor = 0;
    let idx = lower.indexOf(normalizedMsgQuery, cursor);
    const isCurrentMatch = matchedMsgIds[activeMatchIdx] === msgId;
    while (idx !== -1) {
      if (idx > cursor) parts.push(<span key={`${msgId}-t-${cursor}`}>{text.slice(cursor, idx)}</span>);
      parts.push(
        <mark
          key={`${msgId}-m-${idx}`}
          className={`${styles.highlight} ${isCurrentMatch ? styles.highlightActive : ""}`}
        >
          {text.slice(idx, idx + normalizedMsgQuery.length)}
        </mark>,
      );
      cursor = idx + normalizedMsgQuery.length;
      idx = lower.indexOf(normalizedMsgQuery, cursor);
    }
    if (cursor < text.length) parts.push(<span key={`${msgId}-e-${cursor}`}>{text.slice(cursor)}</span>);
    return parts;
  };

  const selectContact = (id: string) => {
    setActiveId(id);
    setMobileShowChat(true);
    setVisibleCount(60);
    setActiveMatchIdx(0);
    setReplyingTo(null);
    setReactingMsgId(null);
    setContacts((prev) =>
      prev.map((c) => (c.id === id ? { ...c, unreadCount: 0 } : c)),
    );
  };

  const toggleReaction = (msgId: string, emoji: string) => {
    if (!activeContact) return;
    setContacts((prev) =>
      prev.map((c) => {
        if (c.id !== activeContact.id) return c;
        return {
          ...c,
          messages: c.messages.map((m) => {
            if (m.id !== msgId) return m;
            const next = { ...m.reactions };
            next[emoji] = (next[emoji] ?? 0) + 1;
            return { ...m, reactions: next };
          }),
        };
      }),
    );
    setReactingMsgId(null);
  };

  const pushMessage = async (text: string, attachments?: WhatsAppAttachment[]) => {
    if (!activeContact || (!text.trim() && !attachments?.length)) return;
    const contactId = activeContact.id;
    const replyRef = replyingTo ?? undefined;
    setReplyingTo(null);

    const outgoing: WhatsAppMessage = {
      id: `m-${Date.now()}`,
      sender: "me",
      text: text.trim(),
      time: nowTime(),
      status: "read",
      attachments,
      replyTo: replyRef,
    };

    setContacts((prev) =>
      prev.map((c) =>
        c.id === contactId
          ? { ...c, messages: [...c.messages, outgoing], unreadCount: 0 }
          : c,
      ),
    );

    if (onSendMessage) {
      setTypingContactId(contactId);
      try {
        const replyText = await onSendMessage(contactId, outgoing.text, attachments, replyRef);
        if (replyText) {
          setContacts((prev) =>
            prev.map((c) =>
              c.id === contactId
                ? {
                    ...c,
                    messages: [
                      ...c.messages,
                      {
                        id: `r-${Date.now()}`,
                        sender: "them",
                        text: replyText,
                        time: nowTime(),
                      },
                    ],
                  }
                : c,
            ),
          );
        }
      } finally {
        setTypingContactId((curr) => (curr === contactId ? null : curr));
      }
    }
  };

  const handleSend = async () => {
    const text = draft.trim();
    if (!text) return;
    setDraft("");
    await pushMessage(text);
  };

  const handleFilesSelected = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (!files.length) return;
    const loaded = await Promise.all(files.map(readFileAsAttachment));
    await pushMessage("", loaded);
  };

  const handleGifSelected = (gif: GifPickerItem) => {
    void pushMessage("", [
      { name: `${gif.title || "gif"}.gif`, url: gif.url, mimeType: "image/gif" },
    ]);
  };

  return (
    <div className={[styles.shell, className].filter(Boolean).join(" ")} style={style}>
      <aside
        className={`${styles.sidebar} ${mobileShowChat ? styles.sidebarHiddenMobile : ""}`}
        aria-label="Chats"
      >
        <div className={styles.sidebarTop}>
          <div className={styles.meRow}>
            <span className={styles.avatar}>
              {currentUserAvatarUrl ? (
                <img src={currentUserAvatarUrl} alt={currentUserName} />
              ) : (
                getInitials(currentUserName)
              )}
              <span className={styles.onlineDot} />
            </span>
            <span className={styles.meName}>{currentUserName}</span>
          </div>
        </div>

        <div className={styles.searchWrap}>
          <label className={styles.searchBox} aria-label="Search chats">
            <SearchIcon />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search or start new chat"
            />
          </label>
          <div className={styles.filterTabs} role="tablist" aria-label="Filter chats">
            <button
              type="button"
              role="tab"
              aria-selected={filterTab === "all"}
              className={`${styles.filterTab} ${filterTab === "all" ? styles.filterTabActive : ""}`}
              onClick={() => setFilterTab("all")}
            >
              All{" "}
              <span className={styles.filterTabCount}>{contacts.length}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filterTab === "unread"}
              className={`${styles.filterTab} ${filterTab === "unread" ? styles.filterTabActive : ""}`}
              onClick={() => setFilterTab("unread")}
            >
              Unread{" "}
              <span className={styles.filterTabCount}>{unreadChatsCount}</span>
            </button>
          </div>
        </div>

        <div className={styles.contactList}>
          {filteredContacts.length === 0 ? (
            <div className={styles.emptyContacts}>No chats match "{search}".</div>
          ) : (
            filteredContacts.map((contact) => {
              const lastMsg = contact.messages.at(-1);
              const previewText = lastMsg
                ? lastMsg.text || lastMsg.attachments?.[0]?.name || "Attachment"
                : "No messages yet";
              const isActive = contact.id === activeContact?.id;
              return (
                <button
                  key={contact.id}
                  type="button"
                  className={`${styles.contactItem} ${isActive ? styles.isActive : ""}`}
                  onClick={() => selectContact(contact.id)}
                >
                  <span
                    className={styles.avatar}
                    style={contact.avatarBg ? { background: contact.avatarBg } : undefined}
                  >
                    {contact.avatarUrl ? (
                      <img src={contact.avatarUrl} alt={contact.name} />
                    ) : (
                      getInitials(contact.name, contact.initials)
                    )}
                    {contact.online && <span className={styles.onlineDot} />}
                  </span>

                  <span className={styles.contactCopy}>
                    <span className={styles.contactTopRow}>
                      <span className={styles.contactName}>{contact.name}</span>
                      <span
                        className={`${styles.contactTime} ${
                          contact.unreadCount ? styles.contactTimeUnread : ""
                        }`}
                      >
                        {lastMsg?.time ?? ""}
                      </span>
                    </span>
                    <span className={styles.contactBottomRow}>
                      <span className={styles.contactPreview}>{previewText}</span>
                      {!!contact.unreadCount && (
                        <span className={styles.unreadBadge}>{contact.unreadCount}</span>
                      )}
                    </span>
                  </span>
                </button>
              );
            })
          )}
        </div>
      </aside>

      <section className={styles.chatPane} aria-label="Conversation">
        {activeContact && (
          <>
            <header className={styles.chatHeader}>
              <div className={styles.chatHeaderUser}>
                <button
                  type="button"
                  className={`${styles.iconBtn} ${styles.mobileBackBtn}`}
                  aria-label="Back to chats"
                  onClick={() => setMobileShowChat(false)}
                >
                  ←
                </button>
                <span
                  className={`${styles.avatar} ${styles.avatarSm}`}
                  style={
                    activeContact.avatarBg ? { background: activeContact.avatarBg } : undefined
                  }
                >
                  {activeContact.avatarUrl ? (
                    <img src={activeContact.avatarUrl} alt={activeContact.name} />
                  ) : (
                    getInitials(activeContact.name, activeContact.initials)
                  )}
                  {activeContact.online && <span className={styles.onlineDot} />}
                </span>
                <div>
                  <div className={styles.chatHeaderName}>{activeContact.name}</div>
                  <div className={styles.chatHeaderStatus}>
                    {getChatStatus(typingContactId === activeContact.id, activeContact)}
                  </div>
                </div>
              </div>
              <div className={styles.headerIcons}>
                <button type="button" className={styles.iconBtn} aria-label="Video call">
                  <VideoIcon />
                </button>
                <button type="button" className={styles.iconBtn} aria-label="Voice call">
                  <PhoneIcon />
                </button>
                <button
                  type="button"
                  className={styles.iconBtn}
                  aria-label="Search messages"
                  title="Search messages"
                  onClick={() => {
                    setMsgSearchOpen((open) => !open);
                    if (msgSearchOpen) {
                      setMsgSearchQuery("");
                      setActiveMatchIdx(0);
                    }
                  }}
                >
                  <SearchIcon />
                </button>
              </div>
            </header>

            {msgSearchOpen && (
              <div className={styles.chatSearchBar}>
                <input
                  type="search"
                  className={styles.chatSearchInput}
                  placeholder={`Search ${activeContact.messages.length.toLocaleString()} messages in ${activeContact.name}…`}
                  value={msgSearchQuery}
                  onChange={(e) => {
                    setMsgSearchQuery(e.target.value);
                    setActiveMatchIdx(0);
                  }}
                />
                {normalizedMsgQuery && (
                  <>
                    <span className={styles.chatSearchCount}>
                      {matchedMsgIds.length === 0
                        ? "0 matches"
                        : `${activeMatchIdx + 1} / ${matchedMsgIds.length.toLocaleString()}`}
                    </span>
                    <button
                      type="button"
                      className={styles.iconBtn}
                      aria-label="Previous match"
                      disabled={matchedMsgIds.length === 0}
                      onClick={() =>
                        setActiveMatchIdx((idx) =>
                          idx <= 0 ? matchedMsgIds.length - 1 : idx - 1,
                        )
                      }
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className={styles.iconBtn}
                      aria-label="Next match"
                      disabled={matchedMsgIds.length === 0}
                      onClick={() =>
                        setActiveMatchIdx((idx) =>
                          idx >= matchedMsgIds.length - 1 ? 0 : idx + 1,
                        )
                      }
                    >
                      ↓
                    </button>
                  </>
                )}
                <button
                  type="button"
                  className={styles.iconBtn}
                  aria-label="Close message search"
                  onClick={() => {
                    setMsgSearchOpen(false);
                    setMsgSearchQuery("");
                    setActiveMatchIdx(0);
                  }}
                >
                  ×
                </button>
              </div>
            )}

            <div className={styles.messagesArea} ref={messagesAreaRef}>
              {hiddenOlderCount > 0 && (
                <button
                  type="button"
                  className={styles.loadOlderBtn}
                  onClick={() => setVisibleCount((c) => c + 100)}
                >
                  Load older messages ({hiddenOlderCount.toLocaleString()} remaining)
                </button>
              )}
              <div className={styles.dayDivider}>TODAY</div>
              {displayedMessages.map((message) => {
                const isMe = message.sender === "me";
                const senderName = isMe ? currentUserName : activeContact.name;
                const actionButtons = (
                  <div className={styles.msgHoverActions}>
                    <button
                      type="button"
                      className={styles.msgActionIconBtn}
                      aria-label="React to message"
                      title="React"
                      onClick={() => setReactingMsgId(message.id)}
                    >
                      ☺
                    </button>
                    <button
                      type="button"
                      className={styles.msgActionIconBtn}
                      aria-label="Reply to message"
                      title="Reply"
                      onClick={() =>
                        setReplyingTo({
                          id: message.id,
                          senderName,
                          text: message.text || message.attachments?.[0]?.name || "Attachment",
                        })
                      }
                    >
                      <ReplyIcon />
                    </button>
                  </div>
                );

                return (
                  <div
                    key={message.id}
                    ref={(el) => {
                      msgRefs.current[message.id] = el;
                    }}
                    className={`${styles.msgRow} ${isMe ? styles.msgOut : styles.msgIn}`}
                  >
                    {isMe && actionButtons}
                    <div
                      className={`${styles.bubbleWrap} ${
                        isMe ? styles.bubbleWrapOut : styles.bubbleWrapIn
                      }`}
                    >
                      <div
                        className={`${styles.bubble} ${
                          isMe ? styles.bubbleOut : styles.bubbleIn
                        }`}
                      >
                        {message.replyTo && (
                          <div className={styles.quotedBox}>
                            <strong>{message.replyTo.senderName}</strong>
                            <span>{message.replyTo.text}</span>
                          </div>
                        )}
                        {!!message.attachments?.length && (
                          <div className={styles.attList}>
                            {message.attachments.map((att, idx) =>
                              isImageAttachment(att) ? (
                                <a
                                  key={`${att.name}-${idx}`}
                                  className={styles.attImageLink}
                                  href={att.url}
                                  download={att.name}
                                >
                                  <img src={att.url} alt={att.name} />
                                </a>
                              ) : (
                                <a
                                  key={`${att.name}-${idx}`}
                                  className={styles.attFileLink}
                                  href={att.url}
                                  download={att.name}
                                >
                                  <PaperclipIcon />
                                  <span>{att.name}</span>
                                </a>
                              ),
                            )}
                          </div>
                        )}
                        {message.text && (
                          <div className={styles.msgText}>
                            {renderHighlighted(message.text, message.id)}
                          </div>
                        )}
                        <div className={styles.msgMeta}>
                          <span>{message.time}</span>
                          {isMe && (
                            <span
                              className={`${styles.ticks} ${
                                message.status === "read" ? styles.ticksRead : ""
                              }`}
                              aria-label={message.status ?? "sent"}
                            >
                              <DoubleCheckIcon />
                            </span>
                          )}
                        </div>
                      </div>
                      {message.reactions && Object.keys(message.reactions).length > 0 && (
                        <div className={styles.reactionsRow}>
                          {Object.entries(message.reactions).map(([emoji, count]) => (
                            <button
                              key={emoji}
                              type="button"
                              className={styles.reactionPill}
                              onClick={() => toggleReaction(message.id, emoji)}
                            >
                              <span>{emoji}</span>
                              {count > 1 && <span>{count}</span>}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                    {!isMe && actionButtons}
                  </div>
                );
              })}
              {typingContactId === activeContact.id && (
                <div className={`${styles.msgRow} ${styles.msgIn}`}>
                  <div className={`${styles.bubble} ${styles.bubbleIn}`}>typing…</div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {reactingMsgId && (
              <dialog
                open
                className={styles.quickReactPopover}
                aria-label="Quick reactions"
                onCancel={() => setReactingMsgId(null)}
              >
                {QUICK_REACTIONS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    className={styles.quickReactBtn}
                    onClick={() => toggleReaction(reactingMsgId, emoji)}
                  >
                    {emoji}
                  </button>
                ))}
                <button
                  type="button"
                  className={styles.msgActionIconBtn}
                  aria-label="Close reactions"
                  onClick={() => setReactingMsgId(null)}
                >
                  ×
                </button>
              </dialog>
            )}

            {replyingTo && (
              <div className={styles.replyBanner}>
                <div className={styles.replyBannerCopy}>
                  <strong>Replying to {replyingTo.senderName}</strong>
                  <span>{replyingTo.text}</span>
                </div>
                <button
                  type="button"
                  className={styles.iconBtn}
                  aria-label="Cancel reply"
                  onClick={() => setReplyingTo(null)}
                >
                  ×
                </button>
              </div>
            )}

            <form
              className={styles.composer}
              onSubmit={(e) => {
                e.preventDefault();
                void handleSend();
              }}
            >
              <input
                ref={fileInputRef}
                type="file"
                multiple
                className={styles.hiddenFile}
                onChange={(e) => void handleFilesSelected(e)}
              />
              <button
                type="button"
                className={styles.attachBtn}
                aria-label="Attach file"
                title="Attach file"
                onClick={() => fileInputRef.current?.click()}
              >
                <PaperclipIcon />
              </button>
              <input
                type="text"
                className={styles.input}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Type a message"
              />
              <div className={styles.emojiWrap}>
                <EmojiPicker onSelect={(emoji) => setDraft((curr) => `${curr}${emoji}`)} />
              </div>
              {onSearchGifs && (
                <>
                  <button
                    type="button"
                    className={styles.gifBtn}
                    aria-label="Add GIF"
                    title="Add GIF"
                    onClick={() => setGifOpen((open) => !open)}
                  >
                    GIF
                  </button>
                  {gifOpen && (
                    <dialog
                      open
                      className={styles.gifDialog}
                      aria-label="GIF picker"
                      onCancel={() => setGifOpen(false)}
                    >
                      <div className={styles.gifHeader}>
                        <strong>Choose a GIF</strong>
                        <button
                          type="button"
                          className={styles.iconBtn}
                          aria-label="Close GIF picker"
                          onClick={() => setGifOpen(false)}
                        >
                          ×
                        </button>
                      </div>
                      <input
                        type="search"
                        className={styles.gifSearch}
                        placeholder="Search Giphy GIFs…"
                        value={gifQuery}
                        onChange={(e) => setGifQuery(e.target.value)}
                      />
                      {gifError && <div className={styles.gifState}>{gifError}</div>}
                      {!gifError && gifLoading && (
                        <div className={styles.gifState}>Loading GIFs…</div>
                      )}
                      {!gifError && !gifLoading && gifItems.length === 0 && (
                        <div className={styles.gifState}>No GIFs found.</div>
                      )}
                      {!gifError && !gifLoading && gifItems.length > 0 && (
                        <div className={styles.gifGrid}>
                          {gifItems.map((gif) => (
                            <button
                              key={gif.id}
                              type="button"
                              className={styles.gifTile}
                              title={gif.title}
                              onClick={() => {
                                handleGifSelected(gif);
                                setGifOpen(false);
                                setGifQuery("");
                              }}
                            >
                              <img src={gif.previewUrl ?? gif.url} alt={gif.title} loading="lazy" />
                            </button>
                          ))}
                        </div>
                      )}
                    </dialog>
                  )}
                </>
              )}
              <button
                type="submit"
                className={styles.sendBtn}
                disabled={!draft.trim()}
                aria-label="Send message"
              >
                <SendIcon />
              </button>
            </form>
          </>
        )}
      </section>
    </div>
  );
}

export default WhatsAppChat;
