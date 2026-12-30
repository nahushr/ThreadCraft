import { useEffect, useRef, useState, type CSSProperties, type JSX } from "react";
import { EmojiPicker } from "@simplishelf/polyform";
import styles from "./GroupChat.module.scss";

export interface GroupChatMember {
  id: string;
  name: string;
  role?: "Admin" | "Lead" | "Member";
  avatarBg?: string;
  initials?: string;
  online?: boolean;
  isMe?: boolean;
}

export interface GroupChatMessage {
  id: string;
  memberId: string;
  text: string;
  time: string;
  replyTo?: { id: string; senderName: string; text: string };
  reactions?: Record<string, number>;
}

export interface GroupChatProps {
  groupName: string;
  description?: string;
  members: readonly GroupChatMember[];
  initialMessages: readonly GroupChatMessage[];
  className?: string;
  style?: CSSProperties;
}

const nowTime = (): string =>
  new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(new Date());

const getInitials = (name: string, fallback?: string): string =>
  fallback ||
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");

export function GroupChat({
  groupName,
  description,
  members,
  initialMessages,
  className,
  style,
}: Readonly<GroupChatProps>): JSX.Element {
  const [messages, setMessages] = useState<GroupChatMessage[]>(() => [...initialMessages]);
  const [visibleCount, setVisibleCount] = useState(40);
  const [draft, setDraft] = useState("");
  const [membersOpen, setMembersOpen] = useState(true);
  const [replyingTo, setReplyingTo] = useState<{ id: string; senderName: string; text: string } | null>(null);
  const [mentionQuery, setMentionQuery] = useState<string | null>(null);
  const [mentionIdx, setMentionIdx] = useState(0);
  const messagesRef = useRef<HTMLDivElement | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const memberById = new Map(members.map((m) => [m.id, m]));
  const me = members.find((m) => m.isMe) ?? members[0];
  const onlineCount = members.filter((m) => m.online).length;
  const visibleMessages = messages.slice(-visibleCount);
  const remainingCount = Math.max(0, messages.length - visibleMessages.length);

  const mentionMatches = mentionQuery === null
    ? []
    : members.filter((m) =>
        m.name.toLowerCase().includes(mentionQuery.toLowerCase()),
      );

  const updateDraftAndMention = (nextValue: string) => {
    setDraft(nextValue);
    const match = /(?:^|\s)@([a-zA-Z0-9 _-]*)$/.exec(nextValue);
    if (match) {
      setMentionQuery(match[1]);
      setMentionIdx(0);
    } else {
      setMentionQuery(null);
    }
  };

  const insertMention = (member: GroupChatMember) => {
    const replaced = draft.replace(/(^|\s)@[a-zA-Z0-9 _-]*$/, `$1@${member.name} `);
    setDraft(replaced);
    setMentionQuery(null);
    setMentionIdx(0);
    inputRef.current?.focus();
  };

  const renderMessageText = (text: string) => {
    if (!members.length) return text;
    const escapedNames = members
      .map((m) => m.name.replace(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`))
      .sort((a, b) => b.length - a.length);
    const pattern = new RegExp(`(@(?:${escapedNames.join("|")}))`, "g");
    const parts = text.split(pattern);
    const partOccurrences = new Map<string, number>();
    return parts.map((part) => {
      const occurrence = partOccurrences.get(part) ?? 0;
      partOccurrences.set(part, occurrence + 1);
      const key = `${part}-${occurrence}`;
      return part.startsWith("@") && members.some((m) => `@${m.name}` === part) ? (
        <span key={key} className={styles.mentionPill}>
          {part}
        </span>
      ) : (
        <span key={key}>{part}</span>
      );
    });
  };

  useEffect(() => {
    if (messagesRef.current) {
      messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
    }
  }, [messages.length]);

  const handleReact = (msgId: string, emoji: string) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === msgId
          ? {
              ...m,
              reactions: {
                ...m.reactions,
                [emoji]: (m.reactions?.[emoji] ?? 0) + 1,
              },
            }
          : m,
      ),
    );
  };

  const handleSend = () => {
    const text = draft.trim();
    if (!text || !me) return;
    setMessages((prev) => [
      ...prev,
      {
        id: `gm-${Date.now()}`,
        memberId: me.id,
        text,
        time: nowTime(),
        replyTo: replyingTo ?? undefined,
      },
    ]);
    setDraft("");
    setMentionQuery(null);
    setReplyingTo(null);
  };

  return (
    <div className={[styles.shell, className].filter(Boolean).join(" ")} style={style}>
      <div className={styles.main}>
        <header className={styles.header}>
          <div className={styles.headerLeft}>
            <div className={styles.groupAvatar}>{getInitials(groupName)}</div>
            <div>
              <div className={styles.groupTitle}>{groupName}</div>
              <div className={styles.groupSubtitle}>
                {description ? `${description} · ` : ""}
                {members.length} members · {onlineCount} online
              </div>
            </div>
          </div>
          <button
            type="button"
            className={styles.membersToggle}
            onClick={() => setMembersOpen((open) => !open)}
          >
            {membersOpen ? "Hide members" : `Members (${members.length})`}
          </button>
        </header>

        <div className={styles.messages} ref={messagesRef}>
          {remainingCount > 0 && (
            <button
              type="button"
              className={styles.loadMoreBtn}
              onClick={() => setVisibleCount((c) => c + 50)}
            >
              Load more messages ({remainingCount.toLocaleString()} remaining)
            </button>
          )}
          {visibleMessages.map((msg) => {
            const sender = memberById.get(msg.memberId);
            const isMe = Boolean(sender?.isMe);
            const senderName = sender?.name ?? "Member";
            const actions = (
              <div className={styles.hoverActions}>
                <button
                  type="button"
                  className={styles.actionBtn}
                  title="React 👍"
                  onClick={() => handleReact(msg.id, "👍")}
                >
                  👍
                </button>
                <button
                  type="button"
                  className={styles.actionBtn}
                  title="Reply"
                  onClick={() => setReplyingTo({ id: msg.id, senderName, text: msg.text })}
                >
                  ↩
                </button>
              </div>
            );

            return (
              <div key={msg.id} className={`${styles.row} ${isMe ? styles.rowMe : styles.rowOther}`}>
                {!isMe && (
                  <div
                    className={styles.memberAvatar}
                    style={{ background: sender?.avatarBg ?? "#087d70" }}
                  >
                    {getInitials(senderName, sender?.initials)}
                    {sender?.online && <span className={styles.onlineDot} />}
                  </div>
                )}
                {isMe && actions}
                <div className={`${styles.bubbleCol} ${isMe ? styles.bubbleColMe : ""}`}>
                  <div className={`${styles.bubble} ${isMe ? styles.bubbleMe : styles.bubbleOther}`}>
                    {!isMe && (
                      <div className={styles.senderLine}>
                        <strong style={{ color: sender?.avatarBg ?? "#087d70" }}>{senderName}</strong>
                        {sender?.role && <span className={styles.roleBadge}>{sender.role}</span>}
                      </div>
                    )}
                    {msg.replyTo && (
                      <div className={styles.quoted}>
                        <strong>{msg.replyTo.senderName}</strong>
                        <span>{msg.replyTo.text}</span>
                      </div>
                    )}
                    <div>{renderMessageText(msg.text)}</div>
                    <div className={styles.time}>{msg.time}</div>
                  </div>
                  {msg.reactions && Object.keys(msg.reactions).length > 0 && (
                    <div className={styles.reactions}>
                      {Object.entries(msg.reactions).map(([emoji, count]) => (
                        <button
                          key={emoji}
                          type="button"
                          className={styles.reactionPill}
                          onClick={() => handleReact(msg.id, emoji)}
                        >
                          {emoji} {count}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                {!isMe && actions}
              </div>
            );
          })}
          <div ref={endRef} />
        </div>

        {replyingTo && (
          <div className={styles.replyBanner}>
            <div>
              <strong>Replying to {replyingTo.senderName}:</strong> {replyingTo.text}
            </div>
            <button
              type="button"
              className={styles.actionBtn}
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
            if (mentionQuery !== null && mentionMatches[mentionIdx]) {
              insertMention(mentionMatches[mentionIdx]);
              return;
            }
            handleSend();
          }}
        >
          {mentionQuery !== null && mentionMatches.length > 0 && (
            <div className={styles.mentionMenu} role="listbox" aria-label="Tag a member">
              {mentionMatches.map((member, idx) => (
                <button
                  key={member.id}
                  type="button"
                  role="option"
                  aria-selected={idx === mentionIdx}
                  className={`${styles.mentionOption} ${
                    idx === mentionIdx ? styles.mentionOptionActive : ""
                  }`}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    insertMention(member);
                  }}
                >
                  <div
                    className={styles.memberAvatar}
                    style={{ background: member.avatarBg ?? "#087d70", width: 28, height: 28, flexBasis: 28, fontSize: 10.5 }}
                  >
                    {getInitials(member.name, member.initials)}
                    {member.online && <span className={styles.onlineDot} />}
                  </div>
                  <div className={styles.memberMeta}>
                    <strong>@{member.name}</strong>
                    <span>{member.role ?? "Member"}</span>
                  </div>
                </button>
              ))}
            </div>
          )}
          <input ref={fileRef} type="file" hidden multiple />
          <button
            type="button"
            className={styles.attachBtn}
            aria-label="Attach file"
            onClick={() => fileRef.current?.click()}
          >
            📎
          </button>
          <input
            ref={inputRef}
            className={styles.input}
            value={draft}
            onChange={(e) => updateDraftAndMention(e.target.value)}
            onKeyDown={(e) => {
              if (mentionQuery === null || mentionMatches.length === 0) return;
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setMentionIdx((i) => (i + 1) % mentionMatches.length);
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setMentionIdx((i) => (i - 1 + mentionMatches.length) % mentionMatches.length);
              } else if (e.key === "Tab") {
                e.preventDefault();
                insertMention(mentionMatches[mentionIdx] ?? mentionMatches[0]);
              } else if (e.key === "Escape") {
                e.preventDefault();
                setMentionQuery(null);
              }
            }}
            placeholder={`Message #${groupName.toLowerCase().replace(/\s+/g, "-")} (type @ to tag)`}
          />
          <div className={styles.emojiCircle}>
            <EmojiPicker onSelect={(emoji) => setDraft((curr) => `${curr}${emoji}`)} />
          </div>
          <button
            type="submit"
            className={styles.sendBtn}
            disabled={!draft.trim()}
            aria-label="Send message"
          >
            ➤
          </button>
        </form>
      </div>

      {membersOpen && (
        <aside className={styles.drawer} aria-label="Group members">
          <div className={styles.drawerHeader}>
            <span>Members ({members.length})</span>
            <button
              type="button"
              className={styles.actionBtn}
              onClick={() => setMembersOpen(false)}
            >
              ×
            </button>
          </div>
          <div className={styles.memberList}>
            {members.map((member) => (
              <div key={member.id} className={styles.memberRow}>
                <div
                  className={styles.memberAvatar}
                  style={{ background: member.avatarBg ?? "#087d70" }}
                >
                  {getInitials(member.name, member.initials)}
                  {member.online && <span className={styles.onlineDot} />}
                </div>
                <div className={styles.memberMeta}>
                  <strong>
                    {member.name}
                    {member.isMe ? " (You)" : ""}
                  </strong>
                  <span>{member.online ? member.role ?? "Online" : "Offline"}</span>
                </div>
              </div>
            ))}
          </div>
        </aside>
      )}
    </div>
  );
}

export default GroupChat;
