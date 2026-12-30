import type { JSX } from "react";
import styles from "../styles/chat.module.scss";

export interface ChatTypingIndicatorProps {
  label?: string;
}

export const ChatTypingIndicator = ({
  label = "Assistant is typing...",
}: ChatTypingIndicatorProps): JSX.Element => (
  <output aria-label={label} className={styles.indicator}>
    <span aria-hidden="true" className={styles.dots}>
      <i />
      <i />
      <i />
    </span>
    <span>{label}</span>
  </output>
);

export default ChatTypingIndicator;
