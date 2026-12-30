import type {
  AIBotChatModelOption,
  AIBotChatProviderOption,
  AIBotChatSendRequest,
  AIBotChatSendResult,
  AIBotChatSession,
} from "@simplishelf/threadcraft";
import {
  generateProviderReply,
  loadProviderModels,
  type ExampleAiProvider,
} from "../aiProviderApi";

type LocalSecrets = Partial<Record<ExampleAiProvider, string>>;

const secretModules = import.meta.glob<LocalSecrets>("../../secrets.json", {
  eager: true,
  import: "default",
});
const secrets: LocalSecrets = secretModules["../../secrets.json"] ?? {};

const getKey = (provider: ExampleAiProvider): string => (secrets[provider] ?? "").trim();

const MOCK_MODELS: Record<ExampleAiProvider, AIBotChatModelOption[]> = {
  groq: [
    { id: "llama-3.3-70b-versatile", label: "Llama 3.3 70B (Mock)", contextWindow: 131072 },
    { id: "mixtral-8x7b-32768", label: "Mixtral 8x7B (Mock)", contextWindow: 32768 },
  ],
  gemini: [
    { id: "gemini-2.5-flash", label: "Gemini 2.5 Flash (Mock)", contextWindow: 1000000 },
    { id: "gemini-2.5-pro", label: "Gemini 2.5 Pro (Mock)", contextWindow: 2000000 },
  ],
  openai: [
    { id: "gpt-4o-mini", label: "GPT-4o mini (Mock)", contextWindow: 128000 },
    { id: "gpt-4.1", label: "GPT-4.1 (Mock)", contextWindow: 1000000 },
  ],
};

export const AI_CHAT_PROVIDERS: readonly AIBotChatProviderOption[] = [
  { id: "groq", label: "Groq", requiresApiKey: !getKey("groq"), models: [] },
  { id: "gemini", label: "Google Gemini", requiresApiKey: !getKey("gemini"), models: [] },
  { id: "openai", label: "OpenAI", requiresApiKey: !getKey("openai"), models: [] },
];

export function createMockAiChatService(seedSessions: readonly AIBotChatSession[] = []) {
  return {
    getInitialSessions: (): readonly AIBotChatSession[] => seedSessions,
    getProviders: (): readonly AIBotChatProviderOption[] => AI_CHAT_PROVIDERS,

    async loadModels(providerId: string): Promise<AIBotChatModelOption[]> {
      const provider = providerId as ExampleAiProvider;
      const apiKey = getKey(provider);
      if (!apiKey) {
        await new Promise((resolve) => window.setTimeout(resolve, 200));
        return MOCK_MODELS[provider] ?? [];
      }
      return loadProviderModels(provider, apiKey);
    },

    async sendMessage(request: AIBotChatSendRequest): Promise<AIBotChatSendResult> {
      const provider = request.provider as ExampleAiProvider;
      const apiKey = getKey(provider);
      if (!apiKey) {
        await new Promise((resolve) => window.setTimeout(resolve, 350));
        return {
          text: `Mock reply from **${provider}** (${request.model}): reviewed ${request.history.length} message(s) in context for "${request.text}".`,
        };
      }
      const text = await generateProviderReply(
        provider,
        request.model,
        apiKey,
        request.history,
      );
      return { text };
    },
  };
}
