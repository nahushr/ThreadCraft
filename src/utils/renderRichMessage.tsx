import type { ReactNode } from "react";

const SAFE_HTML_TAGS = new Set([
  "p", "br", "strong", "b", "em", "i", "u", "s", "del", "code", "pre",
  "h1", "h2", "h3", "h4", "ul", "ol", "li", "blockquote", "a", "hr",
  "table", "thead", "tbody", "tr", "th", "td", "span",
]);

const BLOCKED_HTML_TAGS = new Set(["script", "style", "iframe", "object", "embed"]);
const HTML_TAGS = [
  "p", "br", "div", "strong", "b", "em", "i", "ul", "ol", "li", "pre",
  "code", "table", "blockquote", "a", "h1", "h2", "h3", "h4", "h5", "h6",
];

type KeyFactory = (namespace: string, content: string) => string;
type InlineKind = "strong" | "strike" | "code" | "link" | "emphasis";
type ListKind = "ul" | "ol";

interface InlineToken {
  start: number;
  end: number;
  kind: InlineKind;
  content: string;
  href?: string;
}

interface FencedChunk {
  kind: "code" | "text";
  content: string;
}

interface TextRenderState {
  blocks: ReactNode[];
  listItems: string[];
  listKind: ListKind | null;
  htmlLines: string[];
  keyFor: KeyFactory;
}

const hashText = (value: string): string => {
  let hash = 2166136261;
  for (const character of value) {
    hash ^= character.codePointAt(0) ?? 0;
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
};

const createKeyFactory = (): KeyFactory => {
  const occurrences = new Map<string, number>();
  return (namespace, content) => {
    const base = `${namespace}-${hashText(content)}`;
    const occurrence = occurrences.get(base) ?? 0;
    occurrences.set(base, occurrence + 1);
    return occurrence === 0 ? base : `${base}-${occurrence}`;
  };
};

const isSafeHref = (href: string): boolean => {
  const value = href.trim();
  const protocol = value.toLowerCase();
  return (
    protocol.startsWith("https://") ||
    protocol.startsWith("http://") ||
    protocol.startsWith("mailto:") ||
    value.startsWith("#") ||
    (value.startsWith("/") && !value.startsWith("//"))
  );
};

const escapeHtml = (html: string): string =>
  html
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

const sanitizeElementAttributes = (element: HTMLElement): void => {
  const tag = element.tagName.toLowerCase();
  const href = tag === "a" ? element.getAttribute("href") : null;
  for (const attribute of Array.from(element.attributes)) {
    element.removeAttribute(attribute.name);
  }
  if (tag === "a" && href && isSafeHref(href)) {
    element.setAttribute("href", href.trim());
    element.setAttribute("target", "_blank");
    element.setAttribute("rel", "noreferrer noopener");
  }
};

const sanitizeElement = (parent: Node, node: Node): void => {
  if (node.nodeType !== 1) return;
  const element = node as HTMLElement;
  const tag = element.tagName.toLowerCase();
  if (BLOCKED_HTML_TAGS.has(tag)) {
    element.remove();
    return;
  }
  if (!SAFE_HTML_TAGS.has(tag)) {
    sanitizeChildren(element);
    while (element.firstChild) {
      parent.insertBefore(element.firstChild, element);
    }
    element.remove();
    return;
  }
  sanitizeElementAttributes(element);
  sanitizeChildren(element);
};

const sanitizeChildren = (parent: Node): void => {
  for (const child of Array.from(parent.childNodes)) {
    sanitizeElement(parent, child);
  }
};

const sanitizeHtml = (html: string): string => {
  if (typeof DOMParser === "undefined") return escapeHtml(html);
  const document = new DOMParser().parseFromString(html, "text/html");
  sanitizeChildren(document.body);
  return document.body.innerHTML;
};

const isEscapedAt = (text: string, index: number): boolean => {
  let slashCount = 0;
  for (let cursor = index - 1; cursor >= 0 && text[cursor] === "\\"; cursor -= 1) {
    slashCount += 1;
  }
  return slashCount % 2 === 1;
};

const isSingleEmphasisMarker = (text: string, index: number, marker: string): boolean => {
  if (marker !== "*" && marker !== "_") return true;
  return text[index - 1] !== marker && text[index + 1] !== marker;
};

const findDelimitedToken = (
  text: string,
  from: number,
  marker: string,
  kind: InlineKind,
): InlineToken | null => {
  let opening = text.indexOf(marker, from);
  while (opening >= 0) {
    const validOpening = !isEscapedAt(text, opening) && isSingleEmphasisMarker(text, opening, marker);
    if (validOpening) {
      const closing = text.indexOf(marker, opening + marker.length);
      if (
        closing > opening + marker.length &&
        !isEscapedAt(text, closing) &&
        isSingleEmphasisMarker(text, closing, marker)
      ) {
        return {
          start: opening,
          end: closing + marker.length,
          kind,
          content: text.slice(opening + marker.length, closing),
        };
      }
    }
    opening = text.indexOf(marker, opening + marker.length);
  }
  return null;
};

const isHttpUrl = (value: string): boolean => {
  const normalized = value.toLowerCase();
  return normalized.startsWith("https://") || normalized.startsWith("http://");
};

const containsWhitespace = (value: string): boolean =>
  Array.from(value).some((character) => character.trim() === "");

const findLinkToken = (text: string, from: number): InlineToken | null => {
  const opening = text.indexOf("[", from);
  if (opening < 0 || isEscapedAt(text, opening)) return null;
  const labelEnd = text.indexOf("](", opening + 1);
  if (labelEnd <= opening + 1) return null;
  const urlStart = labelEnd + 2;
  const closing = text.indexOf(")", urlStart);
  if (closing <= urlStart) return null;
  const href = text.slice(urlStart, closing);
  if (!isHttpUrl(href) || containsWhitespace(href)) return null;
  return {
    start: opening,
    end: closing + 1,
    kind: "link",
    content: text.slice(opening + 1, labelEnd),
    href,
  };
};

const findNextInlineToken = (text: string, from: number): InlineToken | null => {
  const candidates = [
    findDelimitedToken(text, from, "**", "strong"),
    findDelimitedToken(text, from, "__", "strong"),
    findDelimitedToken(text, from, "~~", "strike"),
    findDelimitedToken(text, from, "`", "code"),
    findLinkToken(text, from),
    findDelimitedToken(text, from, "*", "emphasis"),
    findDelimitedToken(text, from, "_", "emphasis"),
  ];
  let earliest: InlineToken | null = null;
  for (const candidate of candidates) {
    if (candidate && (!earliest || candidate.start < earliest.start)) earliest = candidate;
  }
  return earliest;
};

const renderInlineToken = (token: InlineToken, key: string): ReactNode => {
  switch (token.kind) {
    case "strong":
      return <strong key={key}>{token.content}</strong>;
    case "strike":
      return <del key={key}>{token.content}</del>;
    case "code":
      return (
        <code
          key={key}
          style={{
            padding: "1px 5px",
            borderRadius: 5,
            background: "rgba(8, 125, 112, 0.1)",
            fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
            fontSize: "0.9em",
          }}
        >
          {token.content}
        </code>
      );
    case "link":
      return (
        <a
          key={key}
          href={token.href}
          target="_blank"
          rel="noreferrer noopener"
          style={{ color: "#087d70", textDecoration: "underline" }}
        >
          {token.content}
        </a>
      );
    case "emphasis":
      return <em key={key}>{token.content}</em>;
  }
};

const renderInlineMarkdown = (text: string, keyFor: KeyFactory): ReactNode[] => {
  const nodes: ReactNode[] = [];
  let cursor = 0;
  while (cursor < text.length) {
    const token = findNextInlineToken(text, cursor);
    if (!token) {
      nodes.push(text.slice(cursor));
      break;
    }
    if (token.start > cursor) nodes.push(text.slice(cursor, token.start));
    nodes.push(renderInlineToken(token, keyFor("inline", `${token.kind}:${token.content}`)));
    cursor = token.end;
  }
  return nodes;
};

const isHtmlLine = (text: string): boolean => {
  const value = text.toLowerCase();
  if (!value.startsWith("<") || value.startsWith("</")) return false;
  const tagText = value.slice(1);
  return HTML_TAGS.some((tag) => {
    if (!tagText.startsWith(tag)) return false;
    const boundary = tagText[tag.length];
    return boundary === ">" || boundary === "/" || boundary === " ";
  });
};

const parseUnorderedItem = (line: string): string | null => {
  const value = line.trimStart();
  const marker = value[0];
  if ((marker !== "-" && marker !== "*") || value[1]?.trim() !== "") return null;
  return value.slice(2).trimStart();
};

const parseOrderedItem = (line: string): string | null => {
  const value = line.trimStart();
  let digitsEnd = 0;
  while (digitsEnd < value.length) {
    const codePoint = value.codePointAt(digitsEnd) ?? 0;
    if (codePoint < 48 || codePoint > 57) break;
    digitsEnd += codePoint > 0xffff ? 2 : 1;
  }
  if (digitsEnd === 0 || value[digitsEnd] !== "." || value[digitsEnd + 1]?.trim() !== "") return null;
  return value.slice(digitsEnd + 2).trimStart();
};

const parseHeading = (line: string): { level: number; content: string } | null => {
  const value = line.trimStart();
  let level = 0;
  while (value[level] === "#" && level < 5) level += 1;
  if (level < 1 || level > 4 || value[level] !== " ") return null;
  return { level, content: value.slice(level + 1).trimStart() };
};

const parseQuote = (line: string): string | null => {
  const value = line.trimStart();
  return value.startsWith(">") ? value.slice(1).trimStart() : null;
};

const isMarkdownBoundaryLine = (line: string): boolean =>
  parseUnorderedItem(line) !== null ||
  parseOrderedItem(line) !== null ||
  parseHeading(line) !== null ||
  parseQuote(line) !== null ||
  line.includes("**") ||
  line.includes("__") ||
  line.includes("`");

const flushList = (state: TextRenderState): void => {
  if (!state.listKind || state.listItems.length === 0) return;
  const ListTag = state.listKind;
  const items = state.listItems;
  state.blocks.push(
    <ListTag
      key={state.keyFor("list", `${state.listKind}:${items.join("\n")}`)}
      style={{ margin: "6px 0", paddingLeft: 20 }}
    >
      {items.map((item) => (
        <li key={state.keyFor("list-item", item)} style={{ margin: "2px 0" }}>
          {renderInlineMarkdown(item, state.keyFor)}
        </li>
      ))}
    </ListTag>,
  );
  state.listItems = [];
  state.listKind = null;
};

const flushHtml = (state: TextRenderState): void => {
  if (state.htmlLines.length === 0) return;
  const html = state.htmlLines.join("\n");
  state.htmlLines = [];
  state.blocks.push(
    <div
      key={state.keyFor("html", html)}
      className="tc-rich-html"
      dangerouslySetInnerHTML={{ __html: sanitizeHtml(html) }}
    />,
  );
};

const appendListItem = (state: TextRenderState, kind: ListKind, item: string): void => {
  if (state.listKind && state.listKind !== kind) flushList(state);
  state.listKind = kind;
  state.listItems.push(item);
};

const headingFontSize = (level: number): number => {
  if (level === 1) return 17;
  if (level === 2) return 15.5;
  return 14;
};

const appendMarkdownBlock = (state: TextRenderState, line: string): void => {
  const heading = parseHeading(line);
  if (heading) {
    state.blocks.push(
      <div
        key={state.keyFor("heading", `${heading.level}:${heading.content}`)}
        style={{ fontWeight: 750, fontSize: headingFontSize(heading.level), margin: "8px 0 4px" }}
      >
        {renderInlineMarkdown(heading.content, state.keyFor)}
      </div>,
    );
    return;
  }
  const quote = parseQuote(line);
  if (quote !== null) {
    state.blocks.push(
      <blockquote
        key={state.keyFor("quote", quote)}
        style={{ margin: "6px 0", padding: "4px 10px", borderLeft: "3px solid #087d70", color: "#496456" }}
      >
        {renderInlineMarkdown(quote, state.keyFor)}
      </blockquote>,
    );
    return;
  }
  state.blocks.push(
    <p key={state.keyFor("paragraph", line)} style={{ margin: "4px 0" }}>
      {renderInlineMarkdown(line, state.keyFor)}
    </p>,
  );
};

const processTextLine = (state: TextRenderState, line: string): void => {
  const trimmed = line.trim();
  if (isHtmlLine(trimmed) && !trimmed.startsWith("`")) {
    flushList(state);
    state.htmlLines.push(line);
    return;
  }
  if (state.htmlLines.length > 0) {
    if (!trimmed) {
      flushHtml(state);
      return;
    }
    if (!isMarkdownBoundaryLine(line)) {
      state.htmlLines.push(line);
      return;
    }
    flushHtml(state);
  }
  const unorderedItem = parseUnorderedItem(line);
  if (unorderedItem !== null) {
    appendListItem(state, "ul", unorderedItem);
    return;
  }
  const orderedItem = parseOrderedItem(line);
  if (orderedItem !== null) {
    appendListItem(state, "ol", orderedItem);
    return;
  }
  flushList(state);
  if (!trimmed) return;
  appendMarkdownBlock(state, line);
};

const renderTextChunk = (text: string, keyFor: KeyFactory): ReactNode[] => {
  const state: TextRenderState = {
    blocks: [],
    listItems: [],
    listKind: null,
    htmlLines: [],
    keyFor,
  };
  for (const line of text.split("\n")) processTextLine(state, line);
  flushList(state);
  flushHtml(state);
  return state.blocks;
};

const splitFencedChunks = (raw: string): FencedChunk[] => {
  const chunks: FencedChunk[] = [];
  let cursor = 0;
  while (cursor < raw.length) {
    const opening = raw.indexOf("```", cursor);
    if (opening < 0) {
      chunks.push({ kind: "text", content: raw.slice(cursor) });
      break;
    }
    if (opening > cursor) chunks.push({ kind: "text", content: raw.slice(cursor, opening) });
    const codeStart = opening + 3;
    const closing = raw.indexOf("```", codeStart);
    if (closing < 0) {
      chunks.push({ kind: "code", content: raw.slice(codeStart) });
      break;
    }
    chunks.push({ kind: "code", content: raw.slice(codeStart, closing) });
    cursor = closing + 3;
  }
  return chunks;
};

const renderCodeChunk = (content: string, key: string): ReactNode => {
  const firstNewline = content.indexOf("\n");
  const source = firstNewline >= 0 ? content.slice(firstNewline + 1) : content;
  const code = source.endsWith("\n") ? source.slice(0, -1) : source;
  return (
    <pre
      key={key}
      style={{
        margin: "8px 0",
        padding: "10px 12px",
        borderRadius: 8,
        background: "#0f241d",
        color: "#e6f5ee",
        overflowX: "auto",
        fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
        fontSize: 12.5,
        lineHeight: 1.5,
      }}
    >
      <code>{code}</code>
    </pre>
  );
};

export function renderRichMessage(raw: string): ReactNode {
  if (!raw) return null;
  const keyFor = createKeyFactory();
  const blocks: ReactNode[] = [];
  for (const chunk of splitFencedChunks(raw)) {
    if (chunk.kind === "code") {
      blocks.push(renderCodeChunk(chunk.content, keyFor("code", chunk.content)));
    } else {
      blocks.push(...renderTextChunk(chunk.content, keyFor));
    }
  }
  return <div style={{ lineHeight: 1.55 }}>{blocks}</div>;
}
