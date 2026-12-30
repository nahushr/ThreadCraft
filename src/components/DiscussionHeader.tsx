import type { JSX } from "react";
import type { ThreadCraftData, ThreadCraftVariant } from "../types";
import { formatDate } from "../utils/formatDate";
import styles from "../styles/chat.module.scss";

export interface DiscussionHeaderLabels {
  headerEyebrow?: string;
  issueHeaderEyebrowTemplate?: string;
  defaultHeaderTitle?: string;
  headerAuthorLabel?: string;
  externalLinkLabel?: string;
}

export interface DiscussionHeaderProps {
  data: ThreadCraftData;
  variant: ThreadCraftVariant;
  labels?: DiscussionHeaderLabels;
  reviewSummaryLabels?: { totalReviews: string; totalRating: string };
  reviewCount?: number;
  averageRating?: number;
}

const getStatusClassName = (status: string | undefined): string => {
  if (status === "open") return styles.statusOpen ?? "";
  if (status === "closed") return styles.statusClosed ?? "";
  return "";
};

const getEyebrow = (
  variant: ThreadCraftVariant,
  data: ThreadCraftData,
  labels: DiscussionHeaderLabels | undefined,
): string | undefined => {
  if (variant === "review") return data.brandName ?? data.author;
  if (variant === "issue" && data.id != null) {
    return (labels?.issueHeaderEyebrowTemplate ?? "Issue #{id}").replace(
      "{id}",
      String(data.id),
    );
  }
  if (labels?.headerEyebrow) return labels.headerEyebrow;
  return variant === "chat" ? "Conversation" : "Issue thread";
};

const StarIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
  </svg>
);

export const DiscussionHeader = ({
  data,
  variant,
  labels,
  reviewSummaryLabels,
  reviewCount,
  averageRating,
}: DiscussionHeaderProps): JSX.Element => {
  const statusValue = data.status?.toLowerCase();
  const statusClass = getStatusClassName(statusValue);
  const eyebrow = getEyebrow(variant, data, labels);

  return (
    <header className={styles.header}>
      <div className={styles.content}>
        {eyebrow && <div className={styles.eyebrow}>{eyebrow}</div>}
        <h2 className={styles.title}>
          {data.title || labels?.defaultHeaderTitle || "Discussion"}
        </h2>
        {data.body &&
          (typeof data.body === "string" ? (
            <p className={styles.body}>{data.body}</p>
          ) : (
            <div className={styles.body}>{data.body}</div>
          ))}
        <div className={styles.details}>
          {data.author && (
            <span>
              {labels?.headerAuthorLabel ?? "Opened by"}{" "}
              <strong>{data.author}</strong>
            </span>
          )}
          {data.createdAt && <time>{formatDate(data.createdAt)}</time>}
          {data.status && (
            <span className={`${styles.status} ${statusClass}`.trim()}>
              {data.status}
            </span>
          )}
        </div>
      </div>
      {variant === "review" && (
        <div className={styles.reviewSummary}>
          <div>
            <span>{reviewSummaryLabels?.totalReviews ?? "Total reviews"}</span>
            <strong>{reviewCount ?? 0}</strong>
          </div>
          <div>
            <span>{reviewSummaryLabels?.totalRating ?? "Total rating"}</span>
            <strong>
              <StarIcon />
              {averageRating == null ? "—" : `${averageRating.toFixed(1)}/5`}
            </strong>
          </div>
        </div>
      )}
      {data.url && (
        <a
          className={styles.externalLink}
          href={data.url}
          target="_blank"
          rel="noreferrer"
        >
          {labels?.externalLinkLabel ?? "Open link"} <span aria-hidden="true">↗</span>
        </a>
      )}
    </header>
  );
};

export default DiscussionHeader;
