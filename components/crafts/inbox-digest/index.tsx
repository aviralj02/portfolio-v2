"use client";

import {
  type KeyboardEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import { ArrowUp, Check, X } from "lucide-react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";

import { cn } from "@/lib/utils";

import { type Message, MESSAGES } from "./messages";

const ROW = 56;
const CARD = 196;
const GAP = 8;
const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const MOVE = { duration: 0.5, ease: EASE_OUT };
const STEP_LOCK = 420;

// Where an item sits relative to the centre of the stack, k places from focus.
const offset = (k: number) => {
  if (k === 0) return -CARD / 2;
  if (k > 0) return CARD / 2 + GAP + (k - 1) * (ROW + GAP);
  return -CARD / 2 + k * (ROW + GAP);
};

export default function InboxDigest() {
  const [active, setActive] = useState(0);
  const [done, setDone] = useState<Record<string, number>>({});
  const stackRef = useRef<HTMLDivElement>(null);
  const lastStep = useRef(0);
  const touchY = useRef<number | null>(null);

  const go = (index: number) =>
    setActive(Math.max(0, Math.min(MESSAGES.length - 1, index)));

  // One step per gesture, however many wheel events a trackpad fires.
  const step = useCallback((dir: number) => {
    const now = performance.now();
    if (now - lastStep.current < STEP_LOCK) return;
    lastStep.current = now;
    setActive((a) => Math.max(0, Math.min(MESSAGES.length - 1, a + dir)));
  }, []);

  useEffect(() => {
    const el = stackRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (Math.abs(e.deltaY) > 4) step(Math.sign(e.deltaY));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [step]);

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.target instanceof HTMLInputElement) return;
    const dir = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    go(active + dir);
  };

  // Let the picked button settle before the next message opens.
  const resolve = (message: Message, index: number, choice: number) => {
    setDone((d) => ({ ...d, [message.id]: choice }));
    window.setTimeout(() => go(index + 1), 650);
  };

  const left = MESSAGES.length - Object.keys(done).length;

  // The next unread message after the one in focus, wrapping to the top.
  const nextUnread = () => {
    const order = MESSAGES.map((_, k) => (active + 1 + k) % MESSAGES.length);
    const next = order.find((k) => !(MESSAGES[k].id in done));
    if (next !== undefined) go(next);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex w-full grow flex-col items-center justify-center gap-5">
        <Header left={left} onJump={nextUnread} />

        <div
          ref={stackRef}
          tabIndex={0}
          role="list"
          aria-label="Inbox, use arrow keys to move between messages"
          onKeyDown={handleKeyDown}
          onPointerDown={(e) => {
            if (e.pointerType === "touch") touchY.current = e.clientY;
          }}
          onPointerUp={(e) => {
            if (touchY.current === null) return;
            const delta = touchY.current - e.clientY;
            touchY.current = null;
            if (Math.abs(delta) > 30) step(Math.sign(delta));
          }}
          className="relative h-95 w-full max-w-[372px] touch-none rounded-3xl outline-none [mask-image:linear-gradient(to_bottom,transparent,#000_18%,#000_82%,transparent)] focus-visible:ring-2 focus-visible:ring-foreground/20"
        >
          {MESSAGES.map((message, i) => (
            <Item
              key={message.id}
              message={message}
              distance={i - active}
              chosen={done[message.id] ?? null}
              onFocus={() => go(i)}
              onResolve={(choice) => resolve(message, i, choice)}
            />
          ))}
        </div>
      </div>
    </MotionConfig>
  );
}

// Lines up with the open card's content: card inset (16) + its padding (12).
function Header({ left, onJump }: { left: number; onJump: () => void }) {
  return (
    <div className="flex w-full max-w-[372px] flex-col gap-3 px-7">
      <div className="flex items-baseline justify-between">
        <span className="text-sm font-semibold tracking-tight">Inbox</span>
        <AnimatePresence initial={false}>
          {left > 0 && (
            <motion.button
              type="button"
              onClick={onJump}
              aria-label={`${left} unread, go to next`}
              exit={{ opacity: 0, filter: "blur(2px)" }}
              transition={{ duration: 0.25, ease: EASE_OUT }}
              className="relative flex cursor-pointer items-baseline gap-1 rounded-md text-xs text-muted-foreground transition-[color,scale] duration-150 ease-out outline-none after:absolute after:-inset-x-2 after:-inset-y-1.5 hover:text-foreground focus-visible:ring-2 focus-visible:ring-foreground/20 active:scale-96"
            >
              <span className="inline-grid overflow-hidden font-medium text-foreground tabular-nums">
                <AnimatePresence initial={false} mode="popLayout">
                  <motion.span
                    key={left}
                    initial={{ opacity: 0, y: -8, filter: "blur(2px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: 8, filter: "blur(2px)" }}
                    transition={{ duration: 0.25, ease: EASE_OUT }}
                  >
                    {left}
                  </motion.span>
                </AnimatePresence>
              </span>
              unread
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      <span aria-hidden className="h-px w-full bg-foreground/10" />

      <span role="status" className="sr-only">
        {left ? `${left} to go` : "All caught up"}
      </span>
    </div>
  );
}

type ItemProps = {
  message: Message;
  distance: number;
  chosen: number | null;
  onFocus: () => void;
  onResolve: (choice: number) => void;
};

function Item({ message, distance, chosen, onFocus, onResolve }: ItemProps) {
  const open = distance === 0;
  const far = Math.abs(distance);
  const outcome = chosen === null ? null : message.actions[chosen];
  const Badge = chosen === 1 ? X : Check;

  return (
    <motion.div
      role="listitem"
      aria-current={open}
      initial={false}
      animate={{
        y: offset(distance),
        height: open ? CARD : ROW,
        width: open ? "calc(100% - 32px)" : "calc(100% - 56px)",
        opacity: far > 2 ? 0 : far === 2 ? 0.4 : 1,
      }}
      transition={MOVE}
      className={cn(
        "absolute top-1/2 left-1/2 -translate-x-1/2 overflow-hidden rounded-[22px] border bg-[var(--surface)]",
        "border-black/[0.06] shadow-[0_1px_2px_rgb(0_0_0/0.06),0_10px_24px_-10px_rgb(0_0_0/0.18)] [--surface:#fff]",
        "dark:border-white/[0.07] dark:shadow-[0_1px_2px_rgb(0_0_0/0.5),0_12px_28px_-10px_rgb(0_0_0/0.8)] dark:[--surface:#0b0b0c]",
        far > 2 && "pointer-events-none",
      )}
    >
      <button
        type="button"
        onClick={onFocus}
        tabIndex={open ? -1 : 0}
        aria-label={`${message.title}, ${outcome?.done ?? message.meta}`}
        className={cn(
          "flex h-[54px] w-full items-center gap-3 px-3 text-left outline-none focus-visible:bg-foreground/[0.04]",
          open ? "cursor-default" : "cursor-pointer",
        )}
      >
        <span className="relative size-8 shrink-0">
          <span
            aria-hidden
            style={{
              backgroundImage: `radial-gradient(circle at 30% 25%, rgb(255 255 255 / 0.45), transparent 55%), linear-gradient(135deg, ${message.avatar})`,
            }}
            className="block size-full rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08)]"
          />
          <AnimatePresence initial={false}>
            {outcome && (
              <motion.span
                key="badge"
                initial={{ opacity: 0, scale: 0.25, filter: "blur(4px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 0.25, filter: "blur(4px)" }}
                transition={{ type: "spring", duration: 0.3, bounce: 0 }}
                className="absolute -right-1 -bottom-1 grid size-4.5 place-items-center rounded-full bg-foreground text-background ring-2 ring-[var(--surface)]"
              >
                <Badge className="size-2.5" strokeWidth={3} />
              </motion.span>
            )}
          </AnimatePresence>
        </span>
        <span
          className={cn(
            "min-w-0 flex-1 truncate text-sm font-medium transition-colors duration-300",
            outcome && "text-muted-foreground",
          )}
        >
          {message.title}
        </span>
        <span className="shrink-0 pr-1 text-[11px] text-muted-foreground tabular-nums">
          {outcome?.done ?? message.meta}
        </span>
      </button>

      <motion.div
        initial={false}
        animate={
          open
            ? { opacity: 1, filter: "blur(0px)", y: 0 }
            : { opacity: 0, filter: "blur(4px)", y: 6 }
        }
        transition={
          open ? { ...MOVE, delay: 0.12 } : { duration: 0.15, ease: "easeOut" }
        }
        inert={!open}
        className="flex flex-col gap-3 px-3 pb-3"
      >
        <div className="h-21">{message.body}</div>
        <Actions message={message} chosen={chosen} onResolve={onResolve} />
      </motion.div>
    </motion.div>
  );
}

const SWAP = { duration: 0.45, ease: EASE_OUT };
// Sharper ease-out for the send button: most of the growth lands in the first frames.
const GROW = { duration: 0.35, ease: [0.16, 1, 0.3, 1] as const };
const fade = {
  initial: { opacity: 0, filter: "blur(4px)" },
  animate: { opacity: 1, filter: "blur(0px)" },
  exit: { opacity: 0, filter: "blur(4px)" },
  transition: { duration: 0.2, ease: EASE_OUT },
};

type ActionsProps = {
  message: Message;
  chosen: number | null;
  onResolve: (choice: number) => void;
};

// The picked button slides over to fill the row as the other one leaves.
function Actions({ message, chosen, onResolve }: ActionsProps) {
  const [reply, setReply] = useState("");

  // The send button stays mounted and grows leftwards over the field into the
  // "Replied" pill, instead of swapping to a different element.
  if (message.reply) {
    const sent = chosen !== null;
    const Done = message.actions[0].icon;

    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!sent && reply.trim()) onResolve(0);
        }}
        className="relative h-8"
      >
        <AnimatePresence initial={false}>
          {!sent && (
            <motion.div
              key="field"
              {...fade}
              className="absolute inset-0 flex items-center rounded-full bg-foreground/[0.06] pr-9 pl-3.5"
            >
              <input
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                placeholder={message.reply}
                aria-label={message.reply}
                className="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-muted-foreground"
              />
            </motion.div>
          )}
        </AnimatePresence>
        <motion.button
          layout
          type="submit"
          aria-label={sent ? message.actions[0].done : "Send"}
          disabled={sent || !reply.trim()}
          transition={GROW}
          style={{ borderRadius: 16 }}
          className={cn(
            "absolute grid cursor-pointer place-items-center overflow-hidden bg-foreground text-background transition-[opacity,scale] duration-150 ease-out enabled:active:scale-96 disabled:cursor-default",
            sent ? "inset-0" : "top-1 right-1 size-6 disabled:opacity-30",
          )}
        >
          {/* Both labels share one grid cell, so the arrow fades out centred. */}
          <AnimatePresence initial={false}>
            {sent ? (
              <motion.span
                key="done"
                layout="position"
                {...fade}
                className="flex items-center gap-1.5 text-xs font-medium whitespace-nowrap [grid-area:1/1]"
              >
                <Done className="size-3.5" strokeWidth={2} />
                {message.actions[0].done}
              </motion.span>
            ) : (
              <motion.span
                key="send"
                layout="position"
                {...fade}
                className="[grid-area:1/1]"
              >
                <ArrowUp className="size-3.5" strokeWidth={2.25} />
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </form>
    );
  }

  return (
    <div className="flex h-8 gap-2">
      <AnimatePresence initial={false} mode="popLayout">
        {message.actions.map((action, i) => {
          if (chosen !== null && chosen !== i) return null;
          const picked = chosen === i;
          const Done = action.icon;

          return (
            <motion.button
              key={action.label}
              layout
              type="button"
              onClick={() => onResolve(i)}
              disabled={chosen !== null}
              exit={{
                opacity: 0,
                scale: 0.9,
                filter: "blur(4px)",
                transition: { duration: 0.2, ease: EASE_OUT },
              }}
              transition={SWAP}
              style={{ borderRadius: 16 }}
              className={cn(
                "h-8 flex-1 cursor-pointer overflow-hidden rounded-full text-xs font-medium transition-[background-color] duration-150 ease-out disabled:cursor-default",
                i === 0
                  ? "bg-foreground text-background"
                  : "bg-foreground/[0.06] enabled:hover:bg-foreground/10",
              )}
            >
              <AnimatePresence initial={false} mode="popLayout">
                {picked ? (
                  <motion.span
                    key="done"
                    layout="position"
                    {...fade}
                    className="flex items-center justify-center gap-1.5"
                  >
                    <Done className="size-3.5" strokeWidth={2} />
                    {action.done}
                  </motion.span>
                ) : (
                  <motion.span
                    key="label"
                    layout="position"
                    {...fade}
                    className="block"
                  >
                    {action.label}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
