import type { GifPickerItem } from "@simplishelf/threadcraft";

interface LocalSecrets {
  giphy?: string;
}

const secretModules = import.meta.glob<LocalSecrets>("../../secrets.json", {
  eager: true,
  import: "default",
});
const giphyKey = (secretModules["../../secrets.json"]?.giphy ?? "").trim();

const makeFallbackGif = (id: string, title: string, bg: string, accent: string): GifPickerItem => {
  const svg = `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="150" viewBox="0 0 240 150">
      <rect width="240" height="150" rx="12" fill="${bg}"/>
      <text x="120" y="76" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="800" fill="${accent}">${title}</text>
      <text x="120" y="102" text-anchor="middle" font-family="sans-serif" font-size="11" fill="${accent}" opacity="0.75">Mock GIF</text>
    </svg>`,
  )}`;
  return { id, title, url: svg, previewUrl: svg };
};

const FALLBACK_GIFS: readonly GifPickerItem[] = [
  makeFallbackGif("mock-ship", "Ship It 🚀", "#eef8f3", "#087d70"),
  makeFallbackGif("mock-thanks", "Thank You 🙏", "#eff6ff", "#1d4ed8"),
  makeFallbackGif("mock-celebrate", "Woohoo 🎉", "#fef3c7", "#b45309"),
  makeFallbackGif("mock-thumbs", "Nice Work 👍", "#f3e8ff", "#7c3aed"),
  makeFallbackGif("mock-ok", "On It! ⚡", "#ecfdf5", "#047857"),
  makeFallbackGif("mock-lgtm", "LGTM ✅", "#f0fdfa", "#0f766e"),
];

export async function searchGifs(query: string, limit = 18): Promise<GifPickerItem[]> {
  const q = query.trim();
  if (!giphyKey) {
    return q
      ? FALLBACK_GIFS.filter((g) => g.title.toLowerCase().includes(q.toLowerCase()))
      : [...FALLBACK_GIFS];
  }

  const url = q
    ? `https://api.giphy.com/v1/gifs/search?api_key=${encodeURIComponent(giphyKey)}&q=${encodeURIComponent(q)}&limit=${limit}&rating=g`
    : `https://api.giphy.com/v1/gifs/trending?api_key=${encodeURIComponent(giphyKey)}&limit=${limit}&rating=g`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Giphy request failed (${response.status}).`);
  }
  const json = (await response.json()) as {
    data?: Array<{
      id: string;
      title?: string;
      images?: {
        fixed_width_small?: { url?: string };
        fixed_height_small?: { url?: string };
        downsized_medium?: { url?: string };
        original?: { url?: string };
      };
    }>;
  };
  return (json.data ?? [])
    .map((item) => ({
      id: item.id,
      title: item.title?.trim() || "GIF",
      url:
        item.images?.downsized_medium?.url ||
        item.images?.original?.url ||
        item.images?.fixed_height_small?.url ||
        "",
      previewUrl:
        item.images?.fixed_width_small?.url ||
        item.images?.fixed_height_small?.url ||
        item.images?.original?.url ||
        "",
    }))
    .filter((item) => Boolean(item.url));
}
