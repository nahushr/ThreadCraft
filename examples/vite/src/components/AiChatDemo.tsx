import { useMemo } from "react";
import { AIBotChat, type AIBotChatSession } from "@simplishelf/threadcraft";
import { createMockAiChatService } from "../integrations";

const initialSessions: readonly AIBotChatSession[] = [
  {
    id: "session-ops-today",
    title: "Orders needing attention",
    updatedAt: "2026-12-23T15:10:00.000Z",
    provider: "groq",
    comments: [
      {
        id: "ai-1",
        author: "Alex Morgan",
        authorType: "user",
        isMine: true,
        text: "Which orders need attention today?",
        createdAt: "2026-12-17T14:00:00.000Z",
      },
      {
        id: "ai-2",
        author: "Operations assistant",
        authorType: "assistant",
        text: "Three orders are awaiting approval and two shipments need a delivery update.",
        createdAt: "2026-12-17T14:00:03.000Z",
      },
    ],
  },
  {
    id: "session-shipping-delays",
    title: "Austin hub carrier delays",
    updatedAt: "2026-12-22T18:45:00.000Z",
    provider: "gemini",
    comments: [
      {
        id: "seed-ship-1",
        author: "Alex Morgan",
        authorType: "user",
        isMine: true,
        text: "Are there any delayed UPS shipments out of Austin today?",
        createdAt: "2026-12-22T18:44:00.000Z",
      },
      {
        id: "seed-ship-2",
        author: "Operations assistant",
        authorType: "assistant",
        text: "2 UPS Ground parcels from Austin Central Hub are delayed ~1 day due to weather. Both customers have been notified.",
        createdAt: "2026-12-22T18:45:00.000Z",
      },
    ],
  },
];

export function AiChatDemo() {
  const aiService = useMemo(() => createMockAiChatService(initialSessions), []);

  return (
    <AIBotChat
      initialSessions={aiService.getInitialSessions()}
      providers={aiService.getProviders()}
      defaultProvider="groq"
      currentUser="Alex Morgan"
      onLoadModels={(providerId) => aiService.loadModels(providerId)}
      onSendMessage={(request) => aiService.sendMessage(request)}
    />
  );
}
