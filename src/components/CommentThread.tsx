import { EmojiPicker } from "@simplishelf/polyform";
import type { CSSProperties, JSX, ReactNode } from "react";
import type {
  ThreadCraftAuthorTypeStyle,
  ThreadCraftComment,
  ThreadCraftVariant,
} from "../types";
import { formatDate, getInitials } from "../utils/formatDate";
import {
  isCustomerComment,
  normalizeReactions,
  REACTION_EMOJIS,
} from "../utils/reactions";
import CommentAttachments from "./CommentAttachments";
import styles from "../styles/chat.module.scss";

const styleFromVariables = (
  values: Record<string, string | undefined>,
): CSSProperties | undefined => {
  const entries = Object.entries(values).filter(([, value]) => value);
  return entries.length ? (Object.fromEntries(entries) as CSSProperties) : undefined;
};

const getAuthorTypeStyle = (
  authorType: string | undefined,
  authorTypeStyles?: Record<string, ThreadCraftAuthorTypeStyle>,
): ThreadCraftAuthorTypeStyle | undefined => {
  if (!authorType) return undefined;
  return authorTypeStyles?.[authorType] ?? authorTypeStyles?.[authorType.toLowerCase()];
};

const getReactionEmoji = (reaction: string): string => reaction.trim();

const ReplyIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <polyline points="9 17 4 12 9 7" />
    <path d="M20 18v-2a4 4 0 0 0-4-4H4" />
  </svg>
);

const StoreIcon = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <polyline points="9 22 9 12 15 12 15 22" />
  </svg>
);

const SupportIcon = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
    <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" />
  </svg>
);

const getChatMessageClassName = (isChat: boolean, isChatUser: boolean): string => {
  if (!isChat) return "";
  return isChatUser ? styles.chatMessageUser : styles.chatMessageAssistant;
};

const getArticleClassName = (
  depth: number,
  isChat: boolean,
  isChatUser: boolean,
): string =>
  [
    styles.comment,
    depth > 0 ? styles.reply : "",
    isChat ? styles.chatMessage : "",
    getChatMessageClassName(isChat, isChatUser),
  ]
    .filter(Boolean)
    .join(" ");

const getBubbleClassName = (
  isChat: boolean,
  isChatUser: boolean,
  isCustomer: boolean,
): string => {
  if (isChat && isChatUser) return [styles.bubble, styles.bubbleChatUser].join(" ");
  if (isChat) return [styles.bubble, styles.bubbleChatAssistant].join(" ");
  if (isCustomer) return [styles.bubble, styles.bubbleCustomer].join(" ");
  return [styles.bubble, styles.bubbleSupport].join(" ");
};

export interface CommentThreadProps {
  comment: ThreadCraftComment;
  authorTypeStyles?: Record<string, ThreadCraftAuthorTypeStyle>;
  depth?: number;
  showRating: boolean;
  allowReplies: boolean;
  reviewMode?: "store" | "customer";
  allowReactions: boolean;
  allowCustomReactions?: boolean;
  maxCustomReactions?: number;
  variant: ThreadCraftVariant;
  labels?: {
    anonymousAuthor?: string;
    comment?: {
      reactionsAriaLabel?: string;
      reactAriaTemplate?: string;
      reactCountAriaTemplate?: string;
      reply?: string;
      ratingMaximum?: number;
      ratingValueTemplate?: string;
      ratingAriaTemplate?: string;
      attachmentListAriaLabel?: string;
      attachmentNameTemplate?: string;
    };
  };
  reactionEmojis?: readonly string[];
  renderCommentBody?: (comment: ThreadCraftComment) => ReactNode;
  onReply?: (comment: ThreadCraftComment) => void;
  reactionCounts?: Record<string, Record<string, number>>;
  selectedReactions?: Record<string, string[]>;
  onReact?: (comment: ThreadCraftComment, emoji: string) => void;
}

interface ResolvedCommentLabels {
  reactionsAriaLabel: string;
  reactAriaTemplate: string;
  reactCountAriaTemplate: string;
  reply: string;
  ratingMaximum: number;
  ratingValueTemplate: string;
  ratingAriaTemplate: string;
  attachmentListAriaLabel: string;
  attachmentNameTemplate: string;
}

const resolveCommentLabels = (
  labels: CommentThreadProps["labels"],
): ResolvedCommentLabels => ({
  reactionsAriaLabel: labels?.comment?.reactionsAriaLabel ?? "Reactions",
  reactAriaTemplate: labels?.comment?.reactAriaTemplate ?? "React with {emoji}",
  reactCountAriaTemplate:
    labels?.comment?.reactCountAriaTemplate ?? "React with {emoji}, {count} reactions",
  reply: labels?.comment?.reply ?? "Reply",
  ratingMaximum: labels?.comment?.ratingMaximum ?? 5,
  ratingValueTemplate: labels?.comment?.ratingValueTemplate ?? "{rating}/{maximum}",
  ratingAriaTemplate:
    labels?.comment?.ratingAriaTemplate ?? "Rated {rating} out of {maximum}",
  attachmentListAriaLabel: labels?.comment?.attachmentListAriaLabel ?? "Attachments",
  attachmentNameTemplate:
    labels?.comment?.attachmentNameTemplate ?? "Attachment {index}",
});

const getDefaultAvatarIcon = (
  comment: ThreadCraftComment,
  authorTypeStyle: ThreadCraftAuthorTypeStyle | undefined,
): ReactNode => {
  if (comment.avatarIcon) return comment.avatarIcon;
  if (authorTypeStyle?.avatarIcon) return authorTypeStyle.avatarIcon;
  const authorType = comment.authorType?.toLowerCase();
  if (authorType === "business") return <StoreIcon />;
  if (authorType === "support") return <SupportIcon />;
  return getInitials(comment.author);
};

function CommentRating({
  rating,
  labels,
}: Readonly<{ rating: number; labels: ResolvedCommentLabels }>): JSX.Element {
  const ratingMaximum = Math.max(0, Math.round(labels.ratingMaximum));
  const roundedRating = Math.max(0, Math.min(ratingMaximum, Math.round(rating)));
  const ratingValue = labels.ratingValueTemplate
    .replace("{rating}", String(rating))
    .replace("{maximum}", String(ratingMaximum));
  const ratingAriaLabel = labels.ratingAriaTemplate
    .replace("{rating}", String(rating))
    .replace("{maximum}", String(ratingMaximum));
  return (
    <div className={styles.rating} aria-label={ratingAriaLabel}>
      <span aria-hidden="true">
        {"★".repeat(roundedRating)}
        {"☆".repeat(ratingMaximum - roundedRating)}
      </span>
      <span className={styles.ratingValue}>{ratingValue}</span>
    </div>
  );
}

interface CommentActionsProps {
  comment: ThreadCraftComment;
  labels: ResolvedCommentLabels;
  reactions: Record<string, number>;
  selectedReactions: readonly string[];
  quickReactions: readonly string[];
  additionalReactions: readonly string[];
  canReplyHere: boolean;
  isChat: boolean;
  allowReactions: boolean;
  allowCustomReactions: boolean;
  maxCustomReactions: number;
  onReply?: (comment: ThreadCraftComment) => void;
  onReact?: (comment: ThreadCraftComment, emoji: string) => void;
}

function CommentReactionButton({
  comment,
  emoji,
  labels,
  count,
  selected,
  onReact,
}: Readonly<{
  comment: ThreadCraftComment;
  emoji: string;
  labels: ResolvedCommentLabels;
  count: number;
  selected: boolean;
  onReact?: (comment: ThreadCraftComment, emoji: string) => void;
}>): JSX.Element {
  const glyph = getReactionEmoji(emoji);
  const label = count > 0
    ? labels.reactCountAriaTemplate
        .replace("{emoji}", emoji)
        .replace("{count}", String(count))
    : labels.reactAriaTemplate.replace("{emoji}", emoji);
  return (
    <button
      aria-label={label}
      aria-pressed={selected}
      data-has-count={count > 0 ? "true" : undefined}
      className={`${styles.reaction} ${selected ? styles.reactionSelected : ""}`}
      key={glyph}
      title={labels.reactAriaTemplate.replace("{emoji}", emoji)}
      type="button"
      onClick={() => onReact?.(comment, emoji)}
    >
      <span className={styles.emojiGlyph} aria-hidden="true">
        {glyph}
      </span>
      {count > 0 && <span>{count}</span>}
    </button>
  );
}

function CommentActions({
  comment,
  labels,
  reactions,
  selectedReactions,
  quickReactions,
  additionalReactions,
  canReplyHere,
  isChat,
  allowReactions,
  allowCustomReactions,
  maxCustomReactions,
  onReply,
  onReact,
}: Readonly<CommentActionsProps>): JSX.Element | null {
  if (!canReplyHere && !allowReactions) return null;
  const renderReaction = (emoji: string): JSX.Element => {
    const glyph = getReactionEmoji(emoji);
    return (
      <CommentReactionButton
        key={glyph}
        comment={comment}
        emoji={emoji}
        labels={labels}
        count={reactions[glyph] || 0}
        selected={selectedReactions.includes(glyph)}
        onReact={onReact}
      />
    );
  };
  return (
    <div className={styles.actions}>
      {allowReactions && (
        <div className={styles.reactions} aria-label={labels.reactionsAriaLabel}>
          {quickReactions.map(renderReaction)}
          {additionalReactions.slice(0, maxCustomReactions).map(renderReaction)}
          {additionalReactions.length > maxCustomReactions && (
            <details className={styles.reactionOverflow}>
              <summary>+{additionalReactions.length - maxCustomReactions} more</summary>
              <div className={styles.reactionOverflowList}>
                {additionalReactions.slice(maxCustomReactions).map(renderReaction)}
              </div>
            </details>
          )}
          {allowCustomReactions && maxCustomReactions > 0 && (
            <div
              className={styles.customReactionPicker}
              title={additionalReactions.length >= maxCustomReactions
                ? `Maximum ${maxCustomReactions} additional reactions`
                : undefined}
            >
              <EmojiPicker
                disabled={additionalReactions.length >= maxCustomReactions}
                onSelect={(emoji) => onReact?.(comment, emoji)}
              />
            </div>
          )}
        </div>
      )}
      {canReplyHere && (
        <button
          className={styles.replyButton}
          type="button"
          aria-label={isChat ? labels.reply : undefined}
          title={isChat ? labels.reply : undefined}
          onClick={() => onReply?.(comment)}
        >
          <ReplyIcon />
          {labels.reply}
        </button>
      )}
    </div>
  );
}

export const CommentThread = ({
  comment,
  authorTypeStyles,
  depth = 0,
  showRating,
  allowReplies,
  reviewMode,
  allowReactions,
  allowCustomReactions,
  maxCustomReactions = 3,
  variant,
  renderCommentBody,
  onReply,
  reactionCounts = {},
  selectedReactions = {},
  onReact,
  labels,
  reactionEmojis = REACTION_EMOJIS,
}: Readonly<CommentThreadProps>): JSX.Element => {
  const commentKey = String(comment.id);
  const reactions = {
    ...normalizeReactions(comment.reactions),
    ...reactionCounts[commentKey],
  };
  const rating = comment.rating ?? comment.ratings;
  const isCustomer = isCustomerComment(comment);
  const authorTypeStyle = getAuthorTypeStyle(comment.authorType, authorTypeStyles);
  const isChat = variant === "chat";
  const isReview = variant === "review";
  const isChatUser =
    isChat &&
    (comment.isMine ??
      (comment.authorType?.toLowerCase() === "user" ||
        comment.authorType?.toLowerCase() === "customer"));

  const badgeStyle = styleFromVariables({
    "--tc-author-chip-color": authorTypeStyle?.color,
    "--tc-author-chip-background": authorTypeStyle?.backgroundColor,
    "--tc-author-chip-border": authorTypeStyle?.borderColor,
  });

  const avatarPalette = [
    ["#dcefe8", "#17654f"],
    ["#e1eaff", "#3159a6"],
    ["#f4e3f5", "#85478c"],
    ["#f9e8d4", "#925b23"],
    ["#dceef5", "#24677e"],
  ];
  const avatarIndex =
    Array.from(comment.author || "?").reduce(
      (sum, character) => sum + (character.codePointAt(0) ?? 0),
      0,
    ) % avatarPalette.length;

  const avatarStyle = styleFromVariables({
    "--tc-avatar-background":
      comment.avatarBackgroundColor ??
      authorTypeStyle?.avatarBackgroundColor ??
      avatarPalette[avatarIndex][0],
    "--tc-avatar-text":
      comment.avatarTextColor ??
      authorTypeStyle?.avatarTextColor ??
      avatarPalette[avatarIndex][1],
    "--tc-avatar-border":
      comment.avatarBorderColor ?? authorTypeStyle?.avatarBorderColor,
  });

  const cardStyle = styleFromVariables({
    "--tc-comment-card-background": comment.cardColor ?? authorTypeStyle?.cardColor,
    "--tc-comment-card-border":
      comment.cardBorderColor ?? authorTypeStyle?.cardBorderColor,
    "--tc-comment-card-text": comment.cardTextColor ?? authorTypeStyle?.cardTextColor,
  });

  const anonymousAuthor = labels?.anonymousAuthor ?? "Anonymous";
  const commentLabels = resolveCommentLabels(labels);

  const quickReactions = [
    ...new Map(reactionEmojis.map((emoji) => [getReactionEmoji(emoji), emoji])).values(),
  ];
  const quickGlyphs = new Set(quickReactions.map(getReactionEmoji));
  const additionalReactions = Object.keys(reactions).filter(
    (emoji) => reactions[emoji] > 0 && !quickGlyphs.has(emoji),
  );
  const canReplyHere =
    allowReplies &&
    (!isReview || !reviewMode || (reviewMode === "store" && isCustomer && !comment.isMine));

  const avatarClassName = `${styles.avatar} ${isCustomer ? styles.avatarCustomer : styles.avatarSupport}`;
  const showAuthorType = !isChat && Boolean(comment.authorType);
  const showQuotedAuthor = depth > 0 && Boolean(comment.quotedAuthor);

  return (
    <article
      className={getArticleClassName(depth, isChat, isChatUser)}
    >
      <div className={`${styles.heading} ${isChat ? styles.chatHeading : ""}`}>
        {comment.authorAvatarUrl ? (
          <img
            alt=""
            aria-hidden="true"
            className={avatarClassName}
            src={comment.authorAvatarUrl}
            style={avatarStyle}
          />
        ) : (
          <span aria-hidden="true" className={avatarClassName} style={avatarStyle}>
            {getDefaultAvatarIcon(comment, authorTypeStyle)}
          </span>
        )}
        <strong className={styles.author}>{comment.author || anonymousAuthor}</strong>
        {showAuthorType && (
          <span className={styles.authorBadge} style={badgeStyle}>
            {authorTypeStyle?.icon && (
              <span aria-hidden="true" className={styles.authorBadgeIcon}>
                {authorTypeStyle.icon}
              </span>
            )}
            {authorTypeStyle?.label ?? comment.authorType}
          </span>
        )}
        {showQuotedAuthor && (
          <span className={styles.parentLabel}>↳ {comment.quotedAuthor}</span>
        )}
        {!isChat && !isReview && comment.createdAt && (
          <time className={styles.timestamp}>{formatDate(comment.createdAt)}</time>
        )}
      </div>

      <div className={getBubbleClassName(isChat, isChatUser, isCustomer)} style={cardStyle}>
        {isChat && comment.quotedText && (
          <blockquote className={styles.chatQuote}>
            {comment.quotedAuthor && <strong>{comment.quotedAuthor}</strong>}
            <span>{comment.quotedText}</span>
          </blockquote>
        )}
        <div className={styles.text}>
          {renderCommentBody ? renderCommentBody(comment) : comment.text ?? comment.body ?? ""}
        </div>

        {showRating && rating != null && (
          <CommentRating rating={rating} labels={commentLabels} />
        )}

        <CommentAttachments attachments={comment.attachments} labels={commentLabels} />

        <CommentActions
          comment={comment}
          labels={commentLabels}
          reactions={reactions}
          selectedReactions={selectedReactions[commentKey] ?? []}
          quickReactions={quickReactions}
          additionalReactions={additionalReactions}
          canReplyHere={canReplyHere}
          isChat={isChat}
          allowReactions={allowReactions}
          allowCustomReactions={Boolean(allowCustomReactions)}
          maxCustomReactions={maxCustomReactions}
          onReply={onReply}
          onReact={onReact}
        />

        {(isChat || isReview) && comment.createdAt && (
          <time
            className={`${styles.timestamp} ${styles.chatTimestamp}`}
            dateTime={comment.createdAt}
          >
            {formatDate(comment.createdAt)}
          </time>
        )}
      </div>

      {!!comment.replies?.length && (
        <div className={styles.replies}>
          {comment.replies.map((reply) => (
            <CommentThread
              key={reply.id}
              comment={reply}
              authorTypeStyles={authorTypeStyles}
              depth={depth + 1}
              showRating={showRating}
              allowReplies={allowReplies}
              reviewMode={reviewMode}
              allowReactions={allowReactions}
              allowCustomReactions={allowCustomReactions}
              maxCustomReactions={maxCustomReactions}
              variant={variant}
              labels={labels}
              reactionEmojis={reactionEmojis}
              renderCommentBody={renderCommentBody}
              onReply={onReply}
              reactionCounts={reactionCounts}
              selectedReactions={selectedReactions}
              onReact={onReact}
            />
          ))}
        </div>
      )}
    </article>
  );
};

export default CommentThread;
