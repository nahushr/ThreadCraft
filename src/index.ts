export { ThreadedDiscussion, GitHubIssueThread, GitHubIssueThread as SupportIssueThread, ReviewThread, ChatThread } from "./ThreadedDiscussion";
export {
  AIBotChat,
  type AIBotChatProps,
  type AIBotChatSession,
  type AIBotChatProviderOption,
  type AIBotChatModelOption,
  type AIBotChatRateLimits,
  type AIBotChatSendRequest,
  type AIBotChatSendResult,
} from "./components/AIBotChat";
export {
  WhatsAppChat,
  type GifPickerItem,
  type WhatsAppAttachment,
  type WhatsAppChatProps,
  type WhatsAppContact,
  type WhatsAppMessage,
  type WhatsAppMessageReplyRef,
} from "./components/WhatsAppChat";
export {
  GroupChat,
  type GroupChatMember,
  type GroupChatMessage,
  type GroupChatProps,
} from "./components/GroupChat";
export { CommentThread, type CommentThreadProps } from "./components/CommentThread";
export { DiscussionHeader, type DiscussionHeaderProps } from "./components/DiscussionHeader";
export { CommentAttachments, type CommentAttachmentsProps } from "./components/CommentAttachments";
export { ChatTypingIndicator, type ChatTypingIndicatorProps } from "./components/ChatTypingIndicator";
export { appendReplyToTree, appendUniqueRootComments, buildCommentTree, countRootComments, prependUniqueRootComments } from "./threadUtils";
export { renderRichMessage } from "./utils/renderRichMessage";
export type {
  ThreadCraftAuthorTypeStyle,
  ThreadCraftAttachment,
  ThreadCraftAttachmentInput,
  ThreadCraftChatBackground,
  ThreadCraftChatColorBackground,
  ThreadCraftChatModel,
  ThreadCraftChatProviderOption,
  ThreadCraftChatImageBackground,
  ThreadCraftComment,
  ThreadCraftData,
  ThreadCraftDiscussionProps,
  ThreadCraftId,
  ThreadCraftIdentityField,
  ThreadCraftIdentityFields,
  ThreadCraftLoadChatModelsRequest,
  ThreadCraftLoadMoreRequest,
  ThreadCraftLoadMoreResult,
  ThreadCraftReplyAuthorType,
  ThreadCraftSubmitPayload,
  ThreadCraftVariant,
} from "./types";
