import {
  GroupChat,
  type GroupChatMember,
  type GroupChatMessage,
} from "@simplishelf/threadcraft";

const members: readonly GroupChatMember[] = [
  { id: "alex", name: "Alex Morgan", role: "Admin", avatarBg: "#087d70", initials: "AM", online: true, isMe: true },
  { id: "maya", name: "Maya Chen", role: "Lead", avatarBg: "#1d4ed8", initials: "MC", online: true },
  { id: "priya", name: "Priya Shah", role: "Lead", avatarBg: "#7c3aed", initials: "PS", online: true },
  { id: "daniel", name: "Daniel Ortiz", role: "Member", avatarBg: "#c2410c", initials: "DO", online: false },
  { id: "kenji", name: "Kenji Sato", role: "Member", avatarBg: "#0f766e", initials: "KS", online: true },
  { id: "hannah", name: "Hannah Brooks", role: "Member", avatarBg: "#be123c", initials: "HB", online: true },
  { id: "noah", name: "Noah Bennett", role: "Member", avatarBg: "#4338ca", initials: "NB", online: false },
  { id: "sofia", name: "Sofia Alvarez", role: "Member", avatarBg: "#047857", initials: "SA", online: true },
  { id: "liam", name: "Liam Patel", role: "Member", avatarBg: "#b45309", initials: "LP", online: false },
  { id: "amara", name: "Amara Okafor", role: "Lead", avatarBg: "#0e7490", initials: "AO", online: true },
  { id: "chloe", name: "Chloe Nguyen", role: "Member", avatarBg: "#6d28d9", initials: "CN", online: true },
  { id: "ethan", name: "Ethan Ross", role: "Member", avatarBg: "#15803d", initials: "ER", online: false },
];

const TOPICS = [
  "Release v0.3.0 QA checklist is ready — @Maya Chen can you double-check the mobile drawer?",
  "Confirmed the sticky sidebar works cleanly across Chrome, Safari, and Firefox!",
  "Just pushed the @mention highlighting update — try typing @ in the composer.",
  "Austin warehouse confirmed all Friday shipments cleared pickup on time.",
  "@Priya Shah @Kenji Sato timezone boundary tests passed 100% (UTC, PST, JST).",
  "Attachment downloads are now triggering directly with original filenames.",
  "Emoji picker loads all 3,010 emojis cleanly with zero clipping.",
  "Updated the docs and README with local `secrets.json` setup steps.",
  "@Amara Okafor can we schedule the launch retrospective for Tuesday at 10 AM?",
  "Performance check: WhatsAppChat renders 100 users × 1,000 messages smoothly!",
  "Quick reminder: please review PR #854 before end of day.",
  "Verified screen reader labels on reply and reaction buttons — looking great 🎉",
];

const formatTime = (index: number): string => {
  const hour24 = (9 + Math.floor(index / 12)) % 24;
  const minute = String((index * 5) % 60).padStart(2, "0");
  const period = hour24 >= 12 ? "PM" : "AM";
  const hour12 = hour24 % 12 || 12;
  return `${hour12}:${minute} ${period}`;
};

const initialMessages: readonly GroupChatMessage[] = Array.from({ length: 300 }, (_, i) => {
  const sender = members[i % members.length];
  const prevSender = i > 0 ? members[(i - 1) % members.length] : undefined;
  const text = TOPICS[i % TOPICS.length];
  const includeReply = i > 0 && i % 5 === 0 && prevSender;
  let reactions: GroupChatMessage["reactions"];
  if (i % 4 === 0) {
    reactions = { "👍": (i % 5) + 1, "🎉": (i % 3) + 1 };
  } else if (i % 3 === 0) {
    reactions = { "❤️": (i % 4) + 1 };
  }

  return {
    id: `gm-seed-${i + 1}`,
    memberId: sender.id,
    text,
    time: formatTime(i),
    replyTo: includeReply
      ? {
          id: `gm-seed-${i}`,
          senderName: prevSender.name,
          text: TOPICS[(i - 1) % TOPICS.length],
        }
      : undefined,
    reactions,
  };
});

export function GroupChatDemo() {
  return (
    <GroupChat
      groupName="Product Launch"
      description="v0.3.0 rollout room"
      members={members}
      initialMessages={initialMessages}
    />
  );
}
