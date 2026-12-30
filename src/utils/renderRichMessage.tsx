import type { ReactNode } from "react";

const SAFE_HTML_TAGS = new Set([
  "p", "br", "strong", "b", "em", "i", "u", "s", "del", "code", "pre",
  "h1", "h2", "h3", "h4", "ul", "ol", "li", "blockquote", "a", "hr",
  "table", "thead", "tbody", "tr", "th", "td", "span",
]);

const SAFE_URL_RE = /^(https?:|mailto:|\/|#)/i;

const sanitizeHtml = (html: string): string => {
  if (typeof DOMParser === "undefined") {
    return html.replace(/<script[\s\S]*?<\/script>/gi, "");
  }
  const doc = new DOMParser().parseFromString(html, "text/html");
  const cleanNode = (node: Node): void => {
    for (const child of Array.from(node.childNodes)) {
      if (child.nodeType === 1) {
        const el = child as HTMLElement;
        const tag = el.tagName.toLowerCase();
        if (tag === "script" || tag === "style" || tag === "iframe" || tag === "object" || tag === "embed") {
          el.remove();
          continue;
        }
        if (!SAFE_HTML_TAGS.has(tag)) {
          // Unwrap unsafe/unknown element but preserve its safe text children
          cleanNode(el);
          while (el.firstChild) {
            node.insertBefore(el.firstChild, el);
          }
          el.remove();
          continue;
        }
        for (const attr of Array.from(el.attributes)) {
          const name = attr.name.toLowerCase();
          if (tag === "a" && name === "href" && SAFE_URL_RE.test(attr.value.trim())) {
            el.setAttribute("target", "_blank");
            el.setAttribute("rel", "noreferrer noopener");
            continue;
          }
          if (tag === "a" && (name === "target" || name === "rel")) continue;
          el.removeAttribute(attr.name);
        }
        cleanNode(el);
      }
    }
  };
  cleanNode(doc.body);
  return doc.body.innerHTML;
};

const renderInlineMarkdown = (text: string, keyPrefix: string): ReactNode[] => {
  const tokenRe =
    /(\*\*[^*]+\*\*|__[^_]+__|~~[^~]+~~|`[^`]+`|\[[^\]]+\]\((https?:\/\/[^\s)]+)\)|\*[^*\n]+\*|_[^_\n]+_)/g;
  const nodes: ReactNode[] = [];
  let cursor = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = tokenRe.exec(text)) !== null) {
    if (match.index > cursor) {
      nodes.push(text.slice(cursor, match.index));
    }
    const token = match[0];
    const key = `${keyPrefix}-${idx++}`;
    if ((token.startsWith("**") && token.endsWith("**")) || (token.startsWith("__") && token.endsWith("__"))) {
      nodes.push(<strong key={key}>{token.slice(2, -2)}</strong>);
    } else if (token.startsWith("~~") && token.endsWith("~~")) {
      nodes.push(<del key={key}>{token.slice(2, -2)}</del>);
    } else if (token.startsWith("`") && token.endsWith("`")) {
      nodes.push(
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
          {token.slice(1, -1)}
        </code>,
      );
    } else if (token.startsWith("[")) {
      const linkMatch = token.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
      if (linkMatch) {
        nodes.push(
          <a
            key={key}
            href={linkMatch[2]}
            target="_blank"
            rel="noreferrer noopener"
            style={{ color: "#087d70", textDecoration: "underline" }}
          >
            {linkMatch[1]}
          </a>,
        );
      } else {
        nodes.push(token);
      }
    } else if ((token.startsWith("*") && token.endsWith("*")) || (token.startsWith("_") && token.endsWith("_"))) {
      nodes.push(<em key={key}>{token.slice(1, -1)}</em>);
    } else {
      nodes.push(token);
    }
    cursor = match.index + token.length;
  }

  if (cursor < text.length) {
    nodes.push(text.slice(cursor));
  }
  return nodes;
};

const looksLikeHtml = (text: string): boolean =>
  /<(p|br|div|strong|b|em|i|ul|ol|li|h[1-6]|pre|code|table|blockquote|a)\b[^>]*>/i.test(text);

export function renderRichMessage(raw: string): ReactNode {
  if (!raw) return null;

  // Always split fenced code blocks first so code examples (even HTML) stay literal.
  const blocks: ReactNode[] = [];
  const fenceParts = raw.split(/(```[\s\S]*?```)/g);

  fenceParts.forEach((part, partIdx) => {
    if (part.startsWith("```") && part.endsWith("```")) {
      const inner = part.slice(3, -3);
      const newlineIdx = inner.indexOf("\n");
      const code = newlineIdx >= 0 ? inner.slice(newlineIdx + 1) : inner;
      blocks.push(
        <pre
          key={`code-${partIdx}`}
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
          <code>{code.replace(/\n$/, "")}</code>
        </pre>,
      );
      return;
    }

    const lines = part.split("\n");
    let listItems: string[] = [];
    let listType: "ul" | "ol" | null = null;
    let htmlBuffer: string[] = [];

    const flushList = (keySuffix: string) => {
      if (!listType || listItems.length === 0) return;
      const Tag = listType;
      blocks.push(
        <Tag
          key={`list-${partIdx}-${keySuffix}`}
          style={{ margin: "6px 0", paddingLeft: 20 }}
        >
          {listItems.map((item, i) => (
            <li key={i} style={{ margin: "2px 0" }}>
              {renderInlineMarkdown(item, `li-${partIdx}-${keySuffix}-${i}`)}
            </li>
          ))}
        </Tag>,
      );
      listItems = [];
      listType = null;
    };

    const flushHtml = (keySuffix: string) => {
      if (htmlBuffer.length === 0) return;
      const html = htmlBuffer.join("\n");
      htmlBuffer = [];
      blocks.push(
        <div
          key={`html-${partIdx}-${keySuffix}`}
          className="tc-rich-html"
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(html) }}
        />,
      );
    };

    lines.forEach((line, lineIdx) => {
      const trimmed = line.trim();
      const ulMatch = line.match(/^\s*[-*]\s+(.*)$/);
      const olMatch = line.match(/^\s*\d+\.\s+(.*)$/);
      const headingMatch = line.match(/^(#{1,4})\s+(.*)$/);
      const quoteMatch = line.match(/^>\s?(.*)$/);
      const isHtmlLine = looksLikeHtml(trimmed) && !trimmed.startsWith("`");

      if (isHtmlLine) {
        flushList(String(lineIdx));
        htmlBuffer.push(line);
        return;
      }

      if (htmlBuffer.length > 0 && trimmed === "") {
        flushHtml(String(lineIdx));
        return;
      }

      if (htmlBuffer.length > 0) {
        if (!ulMatch && !olMatch && !headingMatch && !quoteMatch && !/\*\*|`|__/.test(line)) {
          htmlBuffer.push(line);
          return;
        }
        flushHtml(String(lineIdx));
      }

      if (ulMatch) {
        if (listType && listType !== "ul") flushList(String(lineIdx));
        listType = "ul";
        listItems.push(ulMatch[1]);
        return;
      }
      if (olMatch) {
        if (listType && listType !== "ol") flushList(String(lineIdx));
        listType = "ol";
        listItems.push(olMatch[1]);
        return;
      }

      flushList(String(lineIdx));

      if (!trimmed) return;

      if (headingMatch) {
        const level = headingMatch[1].length;
        blocks.push(
          <div
            key={`h-${partIdx}-${lineIdx}`}
            style={{
              fontWeight: 750,
              fontSize: level === 1 ? 17 : level === 2 ? 15.5 : 14,
              margin: "8px 0 4px",
            }}
          >
            {renderInlineMarkdown(headingMatch[2], `h-${partIdx}-${lineIdx}`)}
          </div>,
        );
      } else if (quoteMatch) {
        blocks.push(
          <blockquote
            key={`q-${partIdx}-${lineIdx}`}
            style={{
              margin: "6px 0",
              padding: "4px 10px",
              borderLeft: "3px solid #087d70",
              color: "#496456",
            }}
          >
            {renderInlineMarkdown(quoteMatch[1], `q-${partIdx}-${lineIdx}`)}
          </blockquote>,
        );
      } else {
        blocks.push(
          <p key={`p-${partIdx}-${lineIdx}`} style={{ margin: "4px 0" }}>
            {renderInlineMarkdown(line, `p-${partIdx}-${lineIdx}`)}
          </p>,
        );
      }
    });

    flushList("end");
    flushHtml("end");
  });

  return <div style={{ lineHeight: 1.55 }}>{blocks}</div>;
}
