import { useState } from "react";
import { ChatThread, type ThreadCraftComment, type ThreadCraftData } from "@simplishelf/threadcraft";

const initialMessages: ThreadCraftComment[] = [
  {
    id: "m1",
    author: "Support Bot",
    authorType: "assistant",
    text: "Hi Alex! Your shipment **#SHP-2048** is scheduled to arrive tomorrow by 5 PM.",
    createdAt: "2026-12-29T14:10:00.000Z",
  },
  {
    id: "m2",
    author: "Alex Morgan",
    authorType: "user",
    isMine: true,
    text: "Can I update the delivery instructions for the loading dock?",
    createdAt: "2026-12-29T14:11:00.000Z",
  },
];

export function CustomChatDemo() {
  const [messages, setMessages] = useState<ThreadCraftComment[]>(initialMessages);
  const [typing, setTyping] = useState(false);

  const data: ThreadCraftData = {
    title: "Support chat",
    comments: messages,
    hasMore: false,
  };

  return (
    <div style={{ height: "100%", minHeight: 0, display: "flex", flexDirection: "column" }}>
      <ChatThread
        data={data}
        currentUser="Alex Morgan"
        showHeader={false}
        showStreamHeading={false}
        allowReplies={false}
        allowReactions={false}
        controlledComments
        chatBackground={{ type: "color", value: "#f0f7f4" }}
        typingIndicator={typing}
        onSubmitComment={async (payload) => {
          const now = new Date().toISOString();
          setMessages((prev) => [
            ...prev,
            {
              id: `u-${Date.now()}`,
              author: "Alex Morgan",
              authorType: "user",
              isMine: true,
              text: payload.text,
              attachments: payload.attachments,
              createdAt: now,
            },
          ]);
          setTyping(true);
          window.setTimeout(() => {
            setMessages((prev) => [
              ...prev,
              {
                id: `a-${Date.now()}`,
                author: "Support Bot",
                authorType: "assistant",
                text: "Got it! I have added your delivery instructions to the carrier manifest.",
                createdAt: new Date().toISOString(),
              },
            ]);
            setTyping(false);
          }, 700);
        }}
      />
    </div>
  );
}
