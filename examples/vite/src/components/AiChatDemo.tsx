import {
  AIBotChat,
  type AIBotChatProviderOption,
  type AIBotChatSession,
} from "@simplishelf/threadcraft";
import {
  generateProviderReply,
  loadProviderModels,
  type ExampleAiProvider,
} from "../aiProviderApi";

type LocalSecrets = Partial<Record<ExampleAiProvider, string>>;

// Optional local secrets file (gitignored). Copy secrets.example.json -> secrets.json.
const secretModules = import.meta.glob<LocalSecrets>("../../secrets.json", {
  eager: true,
  import: "default",
});
const secrets: LocalSecrets = secretModules["../../secrets.json"] ?? {};

const getKey = (provider: ExampleAiProvider): string => (secrets[provider] ?? "").trim();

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

const providers: readonly AIBotChatProviderOption[] = [
  { id: "groq", label: "Groq", requiresApiKey: !getKey("groq"), models: [] },
  { id: "gemini", label: "Google Gemini", requiresApiKey: !getKey("gemini"), models: [] },
  { id: "openai", label: "OpenAI", requiresApiKey: !getKey("openai"), models: [] },
];

export function AiChatDemo() {
  return (
    <AIBotChat
      initialSessions={initialSessions}
      providers={providers}
      defaultProvider="groq"
      currentUser="Alex Morgan"
      onLoadModels={async (providerId) => {
        const provider = providerId as ExampleAiProvider;
        const apiKey = getKey(provider);
        if (!apiKey) {
          throw new Error(`Add a ${provider} API key to examples/vite/secrets.json first.`);
        }
        return loadProviderModels(provider, apiKey);
      }}
      onSendMessage={async (request) => {
        const provider = request.provider as ExampleAiProvider;
        const apiKey = getKey(provider);
        if (!apiKey) {
          await new Promise((resolve) => window.setTimeout(resolve, 400));
          return {
            text: `Preview reply (add your ${provider} key in examples/vite/secrets.json for live responses): I reviewed ${request.history.length} message(s) in context for "${request.text}".`,
          };
        }
        const reply = await generateProviderReply(
          provider,
          request.model,
          apiKey,
          request.history,
        );
        return { text: reply };
      }}
    />
  );
}
