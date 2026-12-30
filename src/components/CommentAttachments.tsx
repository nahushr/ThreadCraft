import type { JSX } from "react";
import type { ThreadCraftAttachmentInput } from "../types";
import styles from "../styles/chat.module.scss";

const IMAGE_EXTENSIONS = new Set(["avif", "gif", "jpeg", "jpg", "png", "webp"]);

const hasImageExtension = (value: string): boolean => {
  const path = value.split(/[?#]/, 1)[0] ?? "";
  const extension = path.split(".").at(-1)?.toLowerCase() ?? "";
  return IMAGE_EXTENSIONS.has(extension);
};

export interface CommentAttachmentsLabels {
  attachmentListAriaLabel: string;
  attachmentNameTemplate: string;
}

export interface CommentAttachmentsProps {
  attachments?: ThreadCraftAttachmentInput[];
  labels?: Partial<CommentAttachmentsLabels>;
}

const DEFAULT_LABELS: CommentAttachmentsLabels = {
  attachmentListAriaLabel: "Attachments",
  attachmentNameTemplate: "Attachment {index}",
};

const PaperclipIcon = () => (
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
    <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
  </svg>
);

const getAttachment = (
  attachment: ThreadCraftAttachmentInput,
  index: number,
  labels: CommentAttachmentsLabels,
) => {
  const fallbackName = labels.attachmentNameTemplate.replace("{index}", String(index + 1));
  if (typeof attachment === "string") {
    const path = attachment.split(/[?#]/, 1)[0] ?? "";
    const isGif = path.toLowerCase().endsWith(".gif");
    return {
      name: fallbackName,
      url: attachment,
      isImage: hasImageExtension(attachment),
      isGif,
    };
  }
  const url = attachment.url || attachment.dataUrl;
  const path = (url ?? "").split(/[?#]/, 1)[0] ?? "";
  const isGif = attachment.mimeType === "image/gif" || path.toLowerCase().endsWith(".gif");
  return {
    name: attachment.name || fallbackName,
    url,
    isImage: Boolean(attachment.mimeType?.startsWith("image/")) || Boolean(attachment.dataUrl),
    isGif,
  };
};

export const CommentAttachments = ({
  attachments = [],
  labels,
}: CommentAttachmentsProps): JSX.Element | null => {
  if (!attachments.length) return null;
  const resolvedLabels: CommentAttachmentsLabels = { ...DEFAULT_LABELS, ...labels };

  return (
    <div className={styles.attachments} aria-label={resolvedLabels.attachmentListAriaLabel}>
      {attachments.map((attachment, index) => {
        const file = getAttachment(attachment, index, resolvedLabels);
        if (file.isGif && file.url) {
          return (
            <img
              key={`${file.url}-${index}`}
              src={file.url}
              alt={file.name}
              style={{
                display: "block",
                maxWidth: 240,
                maxHeight: 200,
                width: "100%",
                borderRadius: 10,
                objectFit: "cover",
              }}
            />
          );
        }
        return file.url ? (
          <a
            className={styles.attachment}
            href={file.url}
            download={file.name}
            key={`${file.name}-${index}`}
          >
            {file.isImage && <img src={file.url} alt="" loading="lazy" />}
            <span className={styles.name}>
              <PaperclipIcon />
              {file.name}
            </span>
          </a>
        ) : (
          <span className={styles.attachment} key={`${file.name}-${index}`}>
            <PaperclipIcon />
            {file.name}
          </span>
        );
      })}
    </div>
  );
};

export default CommentAttachments;
