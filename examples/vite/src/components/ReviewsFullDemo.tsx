import {
  ReviewThread,
  type ThreadCraftComment,
  type ThreadCraftData,
  type ThreadCraftLoadMoreRequest,
  type ThreadCraftLoadMoreResult,
} from "@simplishelf/threadcraft";

const productPhotoSvg = (label: string, bg: string, accent: string): string =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180" viewBox="0 0 320 180">
      <rect width="320" height="180" rx="12" fill="${bg}"/>
      <rect x="20" y="20" width="280" height="140" rx="10" fill="#ffffff" opacity="0.9"/>
      <circle cx="160" cy="76" r="28" fill="${accent}" opacity="0.16"/>
      <path d="M148 78 l8 -10 l8 8 l10 -12 l12 14 z" fill="${accent}" opacity="0.7"/>
      <text x="160" y="132" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="700" fill="${accent}">${label}</text>
    </svg>`,
  )}`;

const allReviews: ThreadCraftComment[] = [
  {
    id: "review-1",
    author: "Morgan Reed",
    authorType: "customer",
    createdAt: "2026-09-26T13:20:00.000Z",
    text: "Really comfortable fabric and a tailored fit. Wore it all week in humid weather and already ordered a second color.",
    rating: 5,
    reactions: { "❤️": 6, "👍": 4, "🔥": 2 },
    attachments: [
      {
        name: "linen-shirt-fit.png",
        mimeType: "image/svg+xml",
        dataUrl: productPhotoSvg("Customer Photo · Olive Medium", "#eef8f3", "#087d70"),
      },
      {
        name: "fabric-closeup.png",
        mimeType: "image/svg+xml",
        dataUrl: productPhotoSvg("Fabric Texture Close-up", "#f0f7f4", "#066a60"),
      },
    ],
    replies: [
      {
        id: "review-1-reply-1",
        author: "ThreadCraft Store",
        authorType: "business",
        createdAt: "2026-09-26T16:05:00.000Z",
        text: "Thanks so much, Morgan! We are thrilled you love the breathable weave. 😊",
        reactions: { "❤️": 2 },
        replies: [
          {
            id: "review-1-reply-2",
            author: "Morgan Reed",
            authorType: "customer",
            createdAt: "2026-09-26T17:12:00.000Z",
            text: "Quick question — does the navy color shrink at all after a cold wash?",
            replies: [
              {
                id: "review-1-reply-3",
                author: "ThreadCraft Store",
                authorType: "business",
                createdAt: "2026-09-26T17:38:00.000Z",
                text: "It is pre-washed at the mill, so cold wash + hang dry keeps the exact same fit!",
                reactions: { "👍": 3 },
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "review-2",
    author: "Elena Brooks",
    authorType: "customer",
    createdAt: "2026-09-27T09:15:00.000Z",
    text: "Breathable, lightweight, and drapes cleanly untucked. Washes nicely with minimal wrinkling.",
    rating: 5,
    reactions: { "👍": 5, "🎉": 1 },
  },
  {
    id: "review-3",
    author: "Devon Patel",
    authorType: "customer",
    createdAt: "2026-09-28T18:40:00.000Z",
    text: "Great stitching overall and sturdy buttons. Sleeves run slightly long, so size down if you prefer a trim fit.",
    rating: 4,
    reactions: { "👍": 4, "👀": 2 },
    replies: [
      {
        id: "review-3-reply-1",
        author: "ThreadCraft Store",
        authorType: "business",
        createdAt: "2026-09-28T19:15:00.000Z",
        text: "Appreciate the sizing feedback, Devon! We added a note to our sleeve measurement chart.",
        reactions: { "✅": 2 },
      },
    ],
  },
  {
    id: "review-4",
    author: "Marcus Vance",
    authorType: "customer",
    createdAt: "2026-09-28T20:10:00.000Z",
    text: "Packed this for a 10-day trip — held up great from flights to dinners.",
    rating: 5,
    reactions: { "🚀": 3, "❤️": 2 },
    attachments: [
      {
        name: "travel-pack-photo.png",
        mimeType: "image/svg+xml",
        dataUrl: productPhotoSvg("Travel Photo · Navy Large", "#e8faf5", "#087d70"),
      },
    ],
  },
  {
    id: "review-5",
    author: "Samira Khan",
    authorType: "customer",
    createdAt: "2026-09-29T08:05:00.000Z",
    text: "Collar holds its shape nicely after multiple wears. Definitely worth the price.",
    rating: 5,
    reactions: { "👍": 3 },
  },
  {
    id: "review-6",
    author: "Lucas Meyer",
    authorType: "customer",
    createdAt: "2026-09-29T09:45:00.000Z",
    text: "Color in person is a little softer than the studio photo, which I actually prefer.",
    rating: 4,
    reactions: { "👍": 2 },
    replies: [
      {
        id: "review-6-reply-1",
        author: "ThreadCraft Store",
        authorType: "business",
        createdAt: "2026-09-29T10:12:00.000Z",
        text: "Glad you like the tone, Lucas! Natural daylight shows off the washed sage finish nicely.",
      },
    ],
  },
  {
    id: "review-7",
    author: "Aisha Rahman",
    authorType: "customer",
    createdAt: "2026-09-29T11:20:00.000Z",
    text: "Ordered as a gift — arrived folded neatly in compostable packaging.",
    rating: 5,
    reactions: { "❤️": 4, "🎉": 2 },
  },
  {
    id: "review-8",
    author: "Owen Carter",
    authorType: "customer",
    createdAt: "2026-09-29T12:15:00.000Z",
    text: "Wish there were a tall option for folks over 6'2\", otherwise fantastic quality.",
    rating: 4,
    reactions: { "👍": 7 },
    replies: [
      {
        id: "review-8-reply-1",
        author: "ThreadCraft Store",
        authorType: "business",
        createdAt: "2026-09-29T12:40:00.000Z",
        text: "Tall sizing is planned for our spring capsule — thanks for voting for it!",
        reactions: { "🎉": 4 },
      },
    ],
  },
  {
    id: "review-9",
    author: "Nadia Novak",
    authorType: "customer",
    createdAt: "2026-09-29T13:30:00.000Z",
    text: "Feels like a boutique shirt twice the price. Five stars.",
    rating: 5,
    reactions: { "❤️": 5 },
  },
  {
    id: "review-10",
    author: "Ethan Ross",
    authorType: "customer",
    createdAt: "2026-09-29T14:05:00.000Z",
    text: "Super breathable on humid summer evenings. My new weekend staple.",
    rating: 5,
    reactions: { "👍": 3, "🔥": 2 },
  },
];

const INITIAL_LIMIT = 4;
const LOAD_MORE_STEP = 3;

const reviewData: ThreadCraftData = {
  id: "linen-shirt",
  kind: "review",
  title: "Linen Everyday Shirt",
  author: "ThreadCraft Store",
  body: "Customer reviews and business replies for the Linen Everyday Shirt.",
  showRating: true,
  hasMore: allReviews.length > INITIAL_LIMIT,
  totalRootComments: allReviews.length,
  authorTypeStyles: {
    customer: {
      label: "Customer",
      color: "#173e2c",
      backgroundColor: "#eef8f3",
      borderColor: "#c6e2d5",
    },
    business: {
      label: "ThreadCraft Store",
      color: "#087d70",
      backgroundColor: "#e8faf5",
      borderColor: "#a7f3d0",
    },
  },
  comments: allReviews.slice(0, INITIAL_LIMIT),
};

const loadMoreReviews = async (
  request: ThreadCraftLoadMoreRequest,
): Promise<ThreadCraftLoadMoreResult> => {
  await new Promise((resolve) => window.setTimeout(resolve, 300));
  const nextComments = allReviews.slice(
    request.offset,
    request.offset + request.limit,
  );
  return {
    comments: nextComments,
    hasMore: request.offset + nextComments.length < allReviews.length,
  };
};

export function ReviewsFullDemo() {
  return (
    <ReviewThread
      data={reviewData}
      currentUser="Alex Morgan"
      showHeader={false}
      showStreamHeading={false}
      initialRootLimit={INITIAL_LIMIT}
      loadMoreCount={LOAD_MORE_STEP}
      loadMoreLabel="Show more reviews"
      newCommentPosition="start"
      allowReplies
      allowReactions
      allowEmoji
      allowAttachments
      onLoadMore={loadMoreReviews}
      onSubmitComment={async (payload) => {
        await new Promise((resolve) => window.setTimeout(resolve, 250));
        console.info("Review submitted:", payload);
      }}
    />
  );
}
