import {
  SupportIssueThread,
  type ThreadCraftComment,
  type ThreadCraftData,
  type ThreadCraftLoadMoreRequest,
  type ThreadCraftLoadMoreResult,
} from "@simplishelf/threadcraft";

const screenshotSvg = (label: string, bg: string, accent: string): string =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180" viewBox="0 0 320 180">
      <rect width="320" height="180" rx="12" fill="${bg}"/>
      <rect x="16" y="16" width="288" height="28" rx="6" fill="#ffffff" opacity="0.9"/>
      <circle cx="30" cy="30" r="5" fill="${accent}"/>
      <rect x="44" y="25" width="120" height="10" rx="5" fill="${accent}" opacity="0.25"/>
      <rect x="16" y="58" width="180" height="106" rx="8" fill="#ffffff" opacity="0.92"/>
      <rect x="208" y="58" width="96" height="48" rx="8" fill="${accent}" opacity="0.18"/>
      <rect x="208" y="116" width="96" height="48" rx="8" fill="#ffffff" opacity="0.92"/>
      <text x="106" y="116" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="700" fill="${accent}">${label}</text>
    </svg>`,
  )}`;

const allIssueComments: ThreadCraftComment[] = [
  {
    id: "issue-1",
    author: "Priya Shah",
    authorType: "customer",
    createdAt: "2026-09-28T15:04:00.000Z",
    text: "I can reproduce this in Chrome 129 on macOS. The date picker shows the correct range, but the Export action stays disabled until a hard refresh.",
    reactions: { "👍": 4, "❤️": 2, "👀": 3 },
    attachments: [
      {
        name: "export-button-disabled.png",
        mimeType: "image/svg+xml",
        dataUrl: screenshotSvg("Export Disabled (Chrome 129)", "#eef8f3", "#087d70"),
      },
      {
        name: "har-trace-sep28.json",
        url: `data:application/json;charset=utf-8,${encodeURIComponent(JSON.stringify({ issue: 842, browser: "Chrome 129", os: "macOS", exportButtonDisabled: true }, null, 2))}`,
        mimeType: "application/json",
      },
    ],
    replies: [
      {
        id: "issue-1-reply-1",
        author: "Maya Chen",
        authorType: "support",
        createdAt: "2026-09-28T15:31:00.000Z",
        text: "Thanks for attaching the screenshot and HAR trace. We spotted a stale memoized validation check in the date-range hook.",
        reactions: { "🎉": 2, "🚀": 1 },
        replies: [
          {
            id: "issue-1-reply-2",
            author: "Priya Shah",
            authorType: "customer",
            createdAt: "2026-09-28T15:42:00.000Z",
            text: "Awesome! I can validate a preview build across Chrome and Safari if that helps.",
            reactions: { "👍": 1 },
            replies: [
              {
                id: "issue-1-reply-3",
                author: "Maya Chen",
                authorType: "support",
                createdAt: "2026-09-28T16:02:00.000Z",
                text: "Could you also check a range crossing into a new month (e.g. Jul 29 – Aug 3)? Attached the test matrix below.",
                attachments: [
                  {
                    name: "date-range-test-matrix.pdf",
                    url: `data:text/plain;charset=utf-8,${encodeURIComponent("Date Range Test Matrix - Issue #842\n- Chrome 129: FAIL\n- Safari 18: FAIL\n- Firefox 130: FAIL (custom ranges)\n")}`,
                    mimeType: "application/pdf",
                  },
                ],
                replies: [
                  {
                    id: "issue-1-reply-4",
                    author: "Priya Shah",
                    authorType: "customer",
                    createdAt: "2026-09-28T16:18:00.000Z",
                    text: "Confirmed — Jul 29 through Aug 3 keeps the Export button disabled in both Chrome 129 and Safari 18.",
                    reactions: { "✅": 2 },
                    attachments: [
                      {
                        name: "month-boundary-repro.png",
                        mimeType: "image/svg+xml",
                        dataUrl: screenshotSvg("Jul 29 – Aug 3 Repro", "#f0f7f4", "#066a60"),
                      },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "issue-2",
    author: "Daniel Ortiz",
    authorType: "customer",
    createdAt: "2026-09-28T17:12:00.000Z",
    text: "Hitting the same issue on Firefox 130 (Linux). Selecting a preset like 'Last 30 days' works, only custom ranges fail.",
    reactions: { "👍": 5, "😂": 1 },
    replies: [
      {
        id: "issue-2-reply-1",
        author: "Maya Chen",
        authorType: "support",
        createdAt: "2026-09-28T17:40:00.000Z",
        text: "Good catch — presets normalize directly to UTC midnight, while custom ranges were keeping local timezone offsets.",
        reactions: { "❤️": 3, "🎉": 2 },
        replies: [
          {
            id: "issue-2-reply-2",
            author: "Jordan Lee",
            authorType: "support",
            createdAt: "2026-09-28T18:05:00.000Z",
            text: "PR #849 normalizes both endpoints before running the validator. Waiting on CI.",
            attachments: [
              {
                name: "pr-849-diff-summary.txt",
                url: `data:text/plain;charset=utf-8,${encodeURIComponent("PR #849: Normalize date range endpoints to YYYY-MM-DD before UTC conversion.\n")}`,
                mimeType: "text/plain",
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "issue-3",
    author: "Hannah Brooks",
    authorType: "customer",
    createdAt: "2026-09-29T08:15:00.000Z",
    text: "After exporting CSV with more than 10,000 rows, does the button re-enable cleanly once the download starts?",
    reactions: { "🤔": 2 },
    replies: [
      {
        id: "issue-3-reply-1",
        author: "Jordan Lee",
        authorType: "support",
        createdAt: "2026-09-29T08:42:00.000Z",
        text: "Yes! We reset `isExporting` inside `finally` and added a 25k-row regression test.",
        reactions: { "👍": 3, "✅": 2 },
      },
    ],
  },
  {
    id: "issue-4",
    author: "Kenji Sato",
    authorType: "customer",
    createdAt: "2026-09-29T09:05:00.000Z",
    text: "In JST (UTC+9), choosing 'Today' flips the end date backward by one day before the fix.",
    reactions: { "👀": 4, "👍": 2 },
    attachments: [
      {
        name: "jst-offset-screenshot.png",
        mimeType: "image/svg+xml",
        dataUrl: screenshotSvg("JST (UTC+9) Offset Bug", "#eef8f3", "#0f5c52"),
      },
    ],
    replies: [
      {
        id: "issue-4-reply-1",
        author: "Maya Chen",
        authorType: "support",
        createdAt: "2026-09-29T09:20:00.000Z",
        text: "Fixed in the same PR — we now compare calendar `YYYY-MM-DD` strings before converting to UTC timestamps.",
        reactions: { "🎉": 4 },
      },
    ],
  },
  {
    id: "issue-5",
    author: "Amara Okafor",
    authorType: "customer",
    createdAt: "2026-09-29T10:02:00.000Z",
    text: "Loaded batch #2! Can we also show a tooltip explaining why Export is disabled when the range exceeds 365 days?",
    reactions: { "👍": 6, "🚀": 2 },
    replies: [
      {
        id: "issue-5-reply-1",
        author: "Maya Chen",
        authorType: "support",
        createdAt: "2026-09-29T10:19:00.000Z",
        text: "Love that idea — filed follow-up enhancement #852 and added inline validation text.",
        reactions: { "❤️": 2 },
      },
    ],
  },
  {
    id: "issue-6",
    author: "Liam Gallagher",
    authorType: "customer",
    createdAt: "2026-09-29T10:55:00.000Z",
    text: "Verified on Edge 129 (Windows 11) with staging build `v0.3.0-beta.4`. Export button enables instantly!",
    reactions: { "✅": 5, "🎉": 3 },
    attachments: [
      {
        name: "edge-verification.png",
        mimeType: "image/svg+xml",
        dataUrl: screenshotSvg("Edge 129 Verified ✓", "#e8faf5", "#087d70"),
      },
    ],
  },
  {
    id: "issue-7",
    author: "Sofia Alvarez",
    authorType: "customer",
    createdAt: "2026-09-29T11:30:00.000Z",
    text: "Does this also fix scheduled weekly reports that share the same DateRangePicker component?",
    replies: [
      {
        id: "issue-7-reply-1",
        author: "Jordan Lee",
        authorType: "support",
        createdAt: "2026-09-29T11:48:00.000Z",
        text: "Yes, both views share the same normalized date hook.",
        reactions: { "👍": 2 },
        replies: [
          {
            id: "issue-7-reply-2",
            author: "Sofia Alvarez",
            authorType: "customer",
            createdAt: "2026-09-29T11:58:00.000Z",
            text: "Confirmed in our staging sandbox — weekly schedules trigger properly now.",
          },
        ],
      },
    ],
  },
  {
    id: "issue-8",
    author: "Noah Bennett",
    authorType: "customer",
    createdAt: "2026-09-29T12:20:00.000Z",
    text: "Loaded batch #3! Sharing our QA checklist CSV in case anyone else wants to run regression checks.",
    attachments: [
      {
        name: "qa-regression-checklist.csv",
        url: `data:text/csv;charset=utf-8,${encodeURIComponent("scenario,browser,status\nCustom range same month,Chrome 129,PASS\nJul 29 - Aug 3,Safari 18,PASS\n25k row CSV export,Edge 129,PASS\n")}`,
        mimeType: "text/csv",
      },
    ],
    reactions: { "❤️": 4, "👍": 3 },
  },
  {
    id: "issue-9",
    author: "Chloe Nguyen",
    authorType: "customer",
    createdAt: "2026-09-29T13:05:00.000Z",
    text: "Tested with screen reader (VoiceOver on macOS) — disabled reason is now announced when focusing the wrapper.",
    reactions: { "🎉": 5 },
  },
  {
    id: "issue-10",
    author: "Maya Chen",
    authorType: "support",
    createdAt: "2026-09-29T13:45:00.000Z",
    text: "Thanks everyone for helping verify! Closing this issue out in the `v0.3.0` release notes.",
    reactions: { "🚀": 6, "✅": 4, "❤️": 3 },
  },
];

const INITIAL_LIMIT = 4;
const LOAD_MORE_STEP = 3;

const supportIssueData: ThreadCraftData = {
  id: 842,
  kind: "issue",
  title: "Export button stays disabled after choosing a date range",
  author: "Priya Shah",
  createdAt: "2026-09-28T14:32:00.000Z",
  status: "Closed",
  url: "https://github.com/",
  body: "The export button stays disabled after I choose a valid date range. Refreshing the page fixes it temporarily.",
  hasMore: allIssueComments.length > INITIAL_LIMIT,
  totalRootComments: allIssueComments.length,
  authorTypeStyles: {
    customer: {
      label: "Customer",
      color: "#173e2c",
      backgroundColor: "#eef8f3",
      borderColor: "#c6e2d5",
    },
    support: {
      label: "Support",
      color: "#087d70",
      backgroundColor: "#e8faf5",
      borderColor: "#a7f3d0",
    },
  },
  comments: allIssueComments.slice(0, INITIAL_LIMIT),
};

const loadMoreIssueComments = async (
  request: ThreadCraftLoadMoreRequest,
): Promise<ThreadCraftLoadMoreResult> => {
  await new Promise((resolve) => window.setTimeout(resolve, 300));
  const nextComments = allIssueComments.slice(
    request.offset,
    request.offset + request.limit,
  );
  return {
    comments: nextComments,
    hasMore: request.offset + nextComments.length < allIssueComments.length,
  };
};

export function SupportIssueThreadDemo() {
  return (
    <SupportIssueThread
      data={supportIssueData}
      currentUser="Alex Morgan"
      showHeader={false}
      showStreamHeading={false}
      initialRootLimit={INITIAL_LIMIT}
      loadMoreCount={LOAD_MORE_STEP}
      loadMoreLabel="Show more comments"
      newCommentPosition="start"
      allowReplies
      allowReactions
      allowEmoji
      allowAttachments
      onLoadMore={loadMoreIssueComments}
      onSubmitComment={async (payload) => {
        console.info("Support issue comment:", payload);
      }}
    />
  );
}
