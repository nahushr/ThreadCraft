import "./styles/showcase.scss";
import { ShowcaseShell, type ShowcaseSection } from "./components/ShowcaseShell";
import { IntroOverviewDemo } from "./components/IntroOverviewDemo";
import introOverviewCode from "./components/IntroOverviewDemo.tsx?raw";
import { SupportIssueThreadDemo } from "./components/SupportIssueThreadDemo";
import supportIssueThreadCode from "./components/SupportIssueThreadDemo.tsx?raw";
import { ReviewsFullDemo } from "./components/ReviewsFullDemo";
import reviewsFullCode from "./components/ReviewsFullDemo.tsx?raw";
import { AiChatDemo } from "./components/AiChatDemo";
import aiChatCode from "./components/AiChatDemo.tsx?raw";
import { CustomChatDemo } from "./components/CustomChatDemo";
import customChatCode from "./components/CustomChatDemo.tsx?raw";
import { WhatsAppChatDemo } from "./components/WhatsAppChatDemo";
import whatsAppChatCode from "./components/WhatsAppChatDemo.tsx?raw";
import { GroupChatDemo } from "./components/GroupChatDemo";
import groupChatCode from "./components/GroupChatDemo.tsx?raw";

const IconInfo = () => (
  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" />
  </svg>
);

const IconSupport = () => (
  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" /><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" /><line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
);

const IconStar = () => (
  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </svg>
);

const IconChat = () => (
  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
  </svg>
);

const sections: readonly ShowcaseSection[] = [
  {
    id: "introduction",
    group: "Getting Started",
    label: "Introduction",
    description: "Overview of ThreadCraft's conversation components, variants, and quick-start setup.",
    icon: <IconInfo />,
    items: [
      {
        id: "overview",
        name: "What is ThreadCraft",
        description: "One React package for GitHub issue discussions, product reviews, and AI or support chat threads.",
        tags: ["Overview", "React", "TypeScript"],
        code: introOverviewCode,
        render: () => <IntroOverviewDemo />,
      },
    ],
  },
  {
    id: "support-issue",
    group: "Threads & Conversations",
    label: "Support Issue Thread",
    description: "OpsCards-styled support ticket & issue thread powered by PolyForm with nested replies, reactions, and composer.",
    icon: <IconSupport />,
    verified: true,
    items: [
      {
        id: "support-issue-thread",
        name: "SupportIssueThread",
        description: "Support issue discussion using the GitHub issue thread data and OpsCards emerald/role-chip styling.",
        code: supportIssueThreadCode,
        allowDeviceToggle: true,
        render: () => <SupportIssueThreadDemo />,
      },
    ],
  },
  {
    id: "reviews",
    group: "Threads & Conversations",
    label: "Product Reviews",
    description: "Customer review feeds with star ratings, verified buyer badges, and seller replies.",
    icon: <IconStar />,
    verified: true,
    items: [
      {
        id: "reviews-full",
        name: "ReviewThread",
        description: "Full paginated customer review stream with star ratings and threaded replies.",
        code: reviewsFullCode,
        allowDeviceToggle: true,
        render: () => <ReviewsFullDemo />,
      },
    ],
  },
  {
    id: "chat",
    group: "Threads & Conversations",
    label: "AI Chat",
    description: "Live AI assistant chat thread with provider/model controls, API key input, and typing indicators.",
    icon: <IconChat />,
    verified: true,
    items: [
      {
        id: "ai-chat",
        name: "AIBotChat",
        description: "Assistant chat workspace with chat history, inline rename/delete, provider & model switcher, context meter, and usage details.",
        code: aiChatCode,
        allowDeviceToggle: true,
        render: () => <AiChatDemo />,
      },
    ],
  },
  {
    id: "support-chat",
    group: "Threads & Conversations",
    label: "Support Chat",
    description: "Customer support chat thread with a custom tinted background and typing indicator.",
    icon: <IconChat />,
    verified: true,
    items: [
      {
        id: "custom-chat",
        name: "ChatThread",
        description: "Support chat demo with a tinted emerald background and simulated typing indicator.",
        code: customChatCode,
        allowDeviceToggle: true,
        render: () => <CustomChatDemo />,
      },
    ],
  },
  {
    id: "whatsapp-chat",
    group: "Threads & Conversations",
    label: "WhatsApp Chat",
    description: "WhatsApp-style messenger with searchable contact sidebar, avatars, unread badges, replies, reactions, and PolyForm emoji picker.",
    icon: <IconChat />,
    verified: true,
    items: [
      {
        id: "whatsapp-chat-demo",
        name: "WhatsAppChat",
        description: "Two-pane messenger UI with live contact search, All/Unread tabs, reply quoting, emoji reactions, GIFs, and attachments.",
        code: whatsAppChatCode,
        allowDeviceToggle: true,
        render: () => <WhatsAppChatDemo />,
      },
    ],
  },
  {
    id: "group-chat",
    group: "Threads & Conversations",
    label: "Group Chat",
    description: "Multi-participant team chat with member list drawer, role badges, reply quoting, and reactions.",
    icon: <IconChat />,
    verified: true,
    items: [
      {
        id: "group-chat-demo",
        name: "GroupChat",
        description: "Multi-user group room with toggleable members drawer, online dots, replies, reactions, and circular composer buttons.",
        code: groupChatCode,
        allowDeviceToggle: true,
        render: () => <GroupChatDemo />,
      },
    ],
  },
];

export default function App() {
  return <ShowcaseShell sections={sections} version="v0.2.9" />;
}
