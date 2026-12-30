import {
  WhatsAppChat,
  type GifPickerItem,
  type WhatsAppContact,
  type WhatsAppMessage,
} from "@simplishelf/threadcraft";

interface LocalSecrets {
  giphy?: string;
}

// Optional local secrets file (gitignored). Copy secrets.example.json -> secrets.json.
const secretModules = import.meta.glob<LocalSecrets>("../../secrets.json", {
  eager: true,
  import: "default",
});
const giphyKey = (secretModules["../../secrets.json"]?.giphy ?? "").trim();

const searchGiphy = async (query: string): Promise<GifPickerItem[]> => {
  if (!giphyKey) {
    throw new Error("Add your giphy key to examples/vite/secrets.json to search GIFs.");
  }
  const q = query.trim();
  const url = q
    ? `https://api.giphy.com/v1/gifs/search?api_key=${encodeURIComponent(giphyKey)}&q=${encodeURIComponent(q)}&limit=18&rating=g`
    : `https://api.giphy.com/v1/gifs/trending?api_key=${encodeURIComponent(giphyKey)}&limit=18&rating=g`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Giphy request failed (${res.status}).`);
  const json = (await res.json()) as {
    data?: Array<{
      id: string;
      title?: string;
      images?: {
        fixed_height_small?: { url?: string };
        original?: { url?: string };
      };
    }>;
  };
  return (json.data ?? [])
    .map((item) => ({
      id: item.id,
      title: item.title || "GIF",
      url: item.images?.original?.url ?? item.images?.fixed_height_small?.url ?? "",
      previewUrl: item.images?.fixed_height_small?.url ?? item.images?.original?.url ?? "",
    }))
    .filter((item) => Boolean(item.url));
};

const FIRST_NAMES = [
  "Priya", "Maya", "Daniel", "Hannah", "Kenji", "Sofia", "Liam", "Amara", "Noah", "Chloe",
  "Ethan", "Aisha", "Lucas", "Elena", "Marcus", "Samira", "Owen", "Nadia", "Devon", "Aria",
];
const LAST_NAMES = [
  "Shah", "Chen", "Ortiz", "Brooks", "Sato", "Alvarez", "Patel", "Okafor", "Bennett", "Nguyen",
  "Ross", "Rahman", "Meyer", "Reed", "Vance", "Khan", "Carter", "Novak", "Kim", "Foster",
];
const COLORS = [
  "#087d70", "#1d4ed8", "#7c3aed", "#c2410c", "#0f766e", "#be123c", "#4338ca", "#047857",
];
const TEMPLATES = [
  "Checking status on order #{n} — looks good to ship.",
  "Customer asked about delivery ETA for shipment #{n}.",
  "Invoice #{n} approved and sent to billing.",
  "Carrier pickup confirmed for Austin warehouse batch #{n}.",
  "Refund request #{n} resolved and customer notified.",
  "Inventory restock alert cleared for SKU-{n}.",
  "Staging build verified — all smoke checks passed (#{n}).",
  "Follow-up scheduled with logistics partner for ticket #{n}.",
  "Updated tracking link sent for parcel #{n}.",
  "QA checklist signed off for release #{n}. 🎉",
];

const formatTime = (index: number): string => {
  const hour24 = (8 + Math.floor(index / 60)) % 24;
  const minute = String(index % 60).padStart(2, "0");
  const period = hour24 >= 12 ? "PM" : "AM";
  const hour12 = hour24 % 12 || 12;
  return `${hour12}:${minute} ${period}`;
};

const buildMessagesForUser = (userIdx: number, count: number): WhatsAppMessage[] => {
  const list: WhatsAppMessage[] = new Array(count);
  for (let i = 0; i < count; i += 1) {
    const template = TEMPLATES[(userIdx + i) % TEMPLATES.length];
    const orderNum = 1000 + userIdx * 100 + i;
    const isMe = i % 2 === 1;
    list[i] = {
      id: `u${userIdx}-m${i}`,
      sender: isMe ? "me" : "them",
      text: `[#${i + 1}] ${template.replace("{n}", String(orderNum))}`,
      time: formatTime(i),
      status: isMe ? "read" : undefined,
    };
  }
  return list;
};

const contacts: readonly WhatsAppContact[] = Array.from({ length: 100 }, (_, i) => {
  const first = FIRST_NAMES[i % FIRST_NAMES.length];
  const last = LAST_NAMES[Math.floor(i / FIRST_NAMES.length) % LAST_NAMES.length];
  const name = i < 20 ? `${first} ${last}` : `${first} ${last} ${i + 1}`;
  return {
    id: `contact-${i + 1}`,
    name,
    initials: `${first[0]}${last[0]}`,
    avatarBg: COLORS[i % COLORS.length],
    online: i % 3 === 0,
    lastSeen: i % 3 === 0 ? undefined : `last seen today at ${formatTime(i * 7)}`,
    unreadCount: i % 4 === 0 ? (i % 5) + 1 : 0,
    messages: buildMessagesForUser(i, 1000),
  };
});

export function WhatsAppChatDemo() {
  return (
    <WhatsAppChat
      currentUserName="Alex Morgan"
      contacts={contacts}
      onSearchGifs={searchGiphy}
      onSendMessage={async (_contactId, text, attachments) => {
        await new Promise((resolve) => window.setTimeout(resolve, 450));
        if (attachments?.length) {
          return `Received ${attachments.map((a) => a.name).join(", ")}!`;
        }
        return `Got it! "${text}" — I'll follow up shortly.`;
      }}
    />
  );
}
