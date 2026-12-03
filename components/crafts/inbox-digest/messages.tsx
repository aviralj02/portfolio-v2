import {
  CalendarCheck,
  CalendarX,
  EyeOff,
  FileCheck,
  FileX,
  GitMerge,
  GitPullRequestClosed,
  type LucideIcon,
  Reply,
  RotateCw,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";

import { cn } from "@/lib/utils";

export type Outcome = { label: string; done: string; icon: LucideIcon };

export type Message = {
  id: string;
  avatar: string;
  title: string;
  meta: string;
  actions: Array<Outcome>;
  reply?: string;
  body: React.ReactNode;
};

const Inset = ({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) => (
  <div
    className={cn(
      "flex h-full flex-col justify-center rounded-xl bg-foreground/4 p-3",
      className,
    )}
  >
    {children}
  </div>
);

const Code = ({
  lines,
}: {
  lines: Array<[string, "add" | "remove" | "error" | null]>;
}) => (
  <Inset className="flex flex-col gap-0.5 p-1.5 font-mono text-[11px] leading-5">
    {lines.map(([text, tone]) => (
      <span
        key={text}
        className={cn(
          "truncate rounded-md px-2",
          tone === "add" &&
            "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
          tone === "remove" && "bg-red-500/10 text-red-700 dark:text-red-400",
          tone === "error" && "text-red-700 dark:text-red-400",
          !tone && "text-muted-foreground",
        )}
      >
        {text}
      </span>
    ))}
  </Inset>
);

// The ring matches the inset behind it (4% foreground over the card surface),
// so overlapping avatars don't show a dark edge while the card fades in.
const Avatar = ({ name, className }: { name: string; className?: string }) => (
  <span
    className={cn(
      "grid size-6 place-items-center rounded-full text-[9px] font-semibold ring-2 ring-[color-mix(in_srgb,hsl(var(--foreground))_4%,var(--surface))]",
      className,
    )}
  >
    {name}
  </span>
);

export const MESSAGES: Array<Message> = [
  {
    id: "pr",
    avatar: "#8b5cf6, #f472b6",
    title: "Fix race in sync worker",
    meta: "#482 · Ravi",
    actions: [
      { label: "Approve", done: "Approved", icon: GitMerge },
      { label: "Decline", done: "Declined", icon: GitPullRequestClosed },
    ],
    body: (
      <Code
        lines={[
          ["const job = queue.next();", null],
          ["- if (job) run(job);", "remove"],
          ["+ if (job && !job.locked) await run(job);", "add"],
        ]}
      />
    ),
  },
  {
    id: "invite",
    avatar: "#3b82f6, #5eead4",
    title: "Design review",
    meta: "Thu · 3:00 PM",
    actions: [
      { label: "Accept", done: "Accepted", icon: CalendarCheck },
      { label: "Decline", done: "Declined", icon: CalendarX },
    ],
    body: (
      <Inset className="flex-row items-center justify-between">
        <div className="flex flex-col gap-0.5">
          <span className="text-sm font-medium tabular-nums">
            3:00 – 3:45 PM
          </span>
          <span className="text-xs text-muted-foreground">
            Room 4B · 45 min
          </span>
        </div>
        {/* Own layer from the start, so the text is not re-rasterised (and
            does not flicker) when the card's blur and fade end. */}
        <div className="flex -space-x-1.5 will-change-transform">
          <Avatar name="M" className="bg-foreground text-background" />
          <Avatar name="E" className="bg-muted-foreground text-background" />
          <Avatar name="+3" className="bg-muted text-foreground" />
        </div>
      </Inset>
    ),
  },
  {
    id: "message",
    avatar: "#f97316, #facc15",
    title: "Maya Chen",
    meta: "2 min ago",
    actions: [{ label: "Send", done: "Replied", icon: Reply }],
    reply: "Reply to Maya",
    body: (
      <Inset className="rounded-tl-sm text-sm text-pretty">
        Pushed the new onboarding copy. Can you give it a read before standup?
      </Inset>
    ),
  },
  {
    id: "build",
    avatar: "#f43f5e, #fb923c",
    title: "Build failed on main",
    meta: "web · 4 min ago",
    actions: [
      { label: "Retry", done: "Retrying", icon: RotateCw },
      { label: "Ignore", done: "Ignored", icon: EyeOff },
    ],
    body: (
      <Code
        lines={[
          ["✓ compiled 214 modules", null],
          ["✗ checkout.test.ts › applies coupon", "error"],
          ["expected 18.00, received 20.00", null],
        ]}
      />
    ),
  },
  {
    id: "file",
    avatar: "#10b981, #a3e635",
    title: "Q3 roadmap.pdf",
    meta: "Sign-off · Elena",
    actions: [
      { label: "Sign off", done: "Signed off", icon: FileCheck },
      { label: "Not yet", done: "Held back", icon: FileX },
    ],
    body: (
      <Inset className="flex-row items-center gap-3 p-2.5">
        <div className="flex h-14 w-11 shrink-0 flex-col gap-1 rounded-md bg-card p-1.5 ring-1 ring-foreground/10">
          <span className="h-1 w-3/4 rounded-full bg-foreground/25" />
          <span className="h-1 rounded-full bg-foreground/10" />
          <span className="h-1 rounded-full bg-foreground/10" />
          <span className="h-1 w-1/2 rounded-full bg-foreground/10" />
        </div>
        <p className="text-xs leading-relaxed text-muted-foreground text-pretty">
          Launch plan for the new editor, pricing changes and the hiring
          timeline for the platform team.
        </p>
      </Inset>
    ),
  },
  {
    id: "mention",
    avatar: "#6366f1, #22d3ee",
    title: "Mentioned in #launch",
    meta: "Sam · 1 hr ago",
    actions: [
      { label: "Yes", done: "Said yes", icon: ThumbsUp },
      { label: "Not today", done: "Said no", icon: ThumbsDown },
    ],
    body: (
      <Inset className="text-sm text-muted-foreground text-pretty">
        <span className="font-medium text-foreground">@you</span> can we get the
        changelog out before the 5pm announcement?
      </Inset>
    ),
  },
];
