"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface StepSimulationProps {
  dark: boolean;
  tweet: string;
  audience: string;
  agentCount: number;
  iterations: number;
  postingStyles: string[];
  apiKey: string;
  onNext: (bestTweet: string, bestScore: number, history: any[], stopReason: string) => void;
  onBack: () => void;
}

interface Notification {
  id: string;
  action: "like" | "repost" | "reply";
  username: string;
  name: string;
  content?: string;
}

interface EngagementState {
  likes: number;
  reposts: number;
  replies: number;
  engaged: number;
  total: number;
}

function hashColor(username: string): string {
  const colors = [
    "#f97316", "#ea580c", "#dc2626", "#db2777",
    "#9333ea", "#7c3aed", "#2563eb", "#0891b2",
    "#059669", "#65a30d", "#ca8a04", "#c2410c",
  ];
  let hash = 0;
  for (let i = 0; i < username.length; i++) {
    hash = username.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
}

function NotificationItem({
  notification,
  dark,
}: {
  notification: Notification;
  dark: boolean;
}) {
  const textPrimary = dark ? "#e7e5e4" : "#0f172a";
  const textMuted = dark ? "#6b7280" : "#71717a";
  const dividerColor = dark ? "rgba(255,255,255,0.07)" : "#f1f5f9";
  const avatarBg = hashColor(notification.username);

  const actionIcon =
    notification.action === "like"
      ? "❤️"
      : notification.action === "repost"
      ? "🔁"
      : "💬";

  const actionText =
    notification.action === "like"
      ? "liked your tweet"
      : notification.action === "repost"
      ? "reposted your tweet"
      : "replied";

  const initials = notification.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.15 } }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="flex items-start gap-3 px-4 py-3"
      style={{ borderBottom: `1px solid ${dividerColor}` }}
    >
      {/* Action icon */}
      <div className="w-5 flex-shrink-0 text-base text-center pt-2.5">
        {actionIcon}
      </div>

      {/* Main content */}
      <div className="flex-1 min-w-0">
        {/* Avatar */}
        <div
          className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white mb-2"
          style={{ background: avatarBg }}
        >
          {initials}
        </div>

        {/* Text */}
        <p className="text-sm leading-snug">
          <span className="font-bold" style={{ color: textPrimary }}>
            {notification.name}
          </span>
          <span style={{ color: textMuted }}> {actionText}</span>
          <span style={{ color: textMuted }}> · now</span>
        </p>

        {notification.content && (
          <p className="text-sm mt-1 line-clamp-2" style={{ color: textMuted }}>
            {notification.content}
          </p>
        )}
      </div>

      {/* Thumbnail */}
      <div
        className="w-12 h-12 rounded-xl flex-shrink-0 flex items-center justify-center text-sm font-bold text-white"
        style={{ background: avatarBg, opacity: 0.35 }}
      >
        {initials[0]}
      </div>
    </motion.div>
  );
}

function TweetCard({
  tweetText,
  iteration,
  totalIterations,
  engagement,
  dark,
}: {
  tweetText: string;
  iteration: number;
  totalIterations: number;
  engagement: EngagementState;
  dark: boolean;
}) {
  const cardBg = dark ? "#000000" : "#ffffff";
  const cardBorder = dark ? "1px solid rgba(255,255,255,0.12)" : "1px solid #e2e8f0";
  const textPrimary = dark ? "#e7e5e4" : "#0f172a";
  const textMuted = dark ? "#6b7280" : "#94a3b8";
  const accent = "#f97316";
  const divider = dark ? "rgba(255,255,255,0.08)" : "#f1f5f9";

  return (
    <div
      className="rounded-2xl overflow-hidden"
      style={{
        background: cardBg,
        border: cardBorder,
        boxShadow: dark
          ? "0 0 0 1px rgba(255,255,255,0.04), 0 20px 40px rgba(0,0,0,0.6)"
          : "0 4px 24px rgba(0,0,0,0.08)",
      }}
    >
      <div className="px-4 pt-4">
        {/* Top row: avatar + Everyone pill */}
        <div className="flex items-center gap-2.5 mb-3">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-white text-sm flex-shrink-0"
            style={{ background: accent }}
          >
            Y
          </div>
          <div
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full"
            style={{ border: `1px solid ${accent}` }}
          >
            <span className="text-xs font-bold" style={{ color: accent }}>
              Everyone
            </span>
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <path
                d="M2.5 3.75L5 6.25L7.5 3.75"
                stroke={accent}
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>

        {/* Tweet text — indented to align with pill */}
        <div className="pl-[52px]">
          <AnimatePresence mode="wait">
            <motion.p
              key={tweetText}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="text-base leading-relaxed whitespace-pre-wrap mb-3"
              style={{ color: textPrimary }}
            >
              {tweetText}
            </motion.p>
          </AnimatePresence>

          {/* Everyone can reply */}
          <div className="flex items-center gap-1.5 mb-4">
            <svg width="14" height="14" viewBox="0 0 24 24" fill={accent}>
              <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z" />
            </svg>
            <span className="text-xs font-semibold" style={{ color: accent }}>
              Everyone can reply
            </span>
          </div>
        </div>
      </div>

      {/* Divider */}
      <div style={{ borderTop: `1px solid ${divider}` }} />

      {/* Engagement + iteration */}
      <div className="flex items-center justify-between px-4 py-3 pl-[68px]">
        <div className="flex items-center gap-5">
          <div className="flex items-center gap-1.5">
            <span className="text-base">❤️</span>
            <motion.span key={engagement.likes} initial={{ y: -4, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="text-sm font-bold tabular-nums" style={{ color: textPrimary }}>
              {engagement.likes}
            </motion.span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-base">🔁</span>
            <motion.span key={engagement.reposts} initial={{ y: -4, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="text-sm font-bold tabular-nums" style={{ color: textPrimary }}>
              {engagement.reposts}
            </motion.span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-base">💬</span>
            <motion.span key={engagement.replies} initial={{ y: -4, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="text-sm font-bold tabular-nums" style={{ color: textPrimary }}>
              {engagement.replies}
            </motion.span>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {iteration > 0 && (
            <motion.div
              key={iteration}
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="text-xs font-semibold px-2.5 py-1 rounded-full"
              style={{
                background: "rgba(249,115,22,0.12)",
                border: "1px solid rgba(249,115,22,0.25)",
                color: accent,
              }}
            >
              {iteration}/{totalIterations}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function StepSimulation({
  dark,
  tweet,
  audience,
  agentCount,
  iterations,
  postingStyles,
  apiKey,
  onNext,
  onBack,
}: StepSimulationProps) {
  const [currentTweet, setCurrentTweet] = useState(tweet);
  const [currentIteration, setCurrentIteration] = useState(0);
  const [engagement, setEngagement] = useState<EngagementState>({
    likes: 0,
    reposts: 0,
    replies: 0,
    engaged: 0,
    total: agentCount - 1,
  });
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<any[]>([]);
  const notifIdRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);

  const bg = dark ? "#0c0a09" : "#f8f7f4";
  const cardBg = dark ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.85)";
  const cardBorder = dark
    ? "1px solid rgba(255,255,255,0.08)"
    : "1px solid #e7e5e4";
  const textPrimary = dark ? "#fafaf9" : "#1c1917";
  const textMuted = dark ? "#a8a29e" : "#78716c";
  const textDim = dark ? "#57534e" : "#a8a29e";
  const accent = dark ? "#f97316" : "#ea580c";

  useEffect(() => {
    const controller = new AbortController();
    abortRef.current = controller;

    async function runSimulation() {
      try {
        const response = await fetch("http://localhost:8000/simulate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            tweet,
            audience,
            agent_count: agentCount,
            iterations,
            posting_styles: postingStyles,
            api_key: apiKey,
          }),
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`Server error: ${response.status}`);
        }

        const reader = response.body!.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";

          for (const line of lines) {
            if (!line.startsWith("data: ")) continue;
            const raw = line.slice(6).trim();
            if (!raw || raw === "[DONE]") continue;

            let event: any;
            try {
              event = JSON.parse(raw);
            } catch {
              continue;
            }

            if (event.type === "agent_action") {
              setLoading(false);
              if (event.action === "ignore") continue;

              const id = String(notifIdRef.current++);
              const notif: Notification = {
                id,
                action: event.action,
                username: event.username,
                name: event.name,
                content: event.content || undefined,
              };

              setNotifications((prev) => {
                const next = [notif, ...prev];
                return next.slice(0, 20);
              });

              // Increment engagement counts in real time
              setEngagement((prev) => {
                const next = { ...prev };
                if (event.action === "like") next.likes += 1;
                else if (event.action === "repost") next.reposts += 1;
                else if (event.action === "reply") next.replies += 1;
                next.engaged = Math.min(next.engaged + 1, next.total);
                return next;
              });
            } else if (event.type === "tweet_update") {
              setCurrentTweet(event.tweet);
              setNotifications([]);
              setEngagement({ likes: 0, reposts: 0, replies: 0, engaged: 0, total: agentCount - 1 });
            } else if (event.type === "iteration") {
              setLoading(false);
              setCurrentIteration(event.iteration);
              setHistory((prev) => [...prev, event]);
            } else if (event.type === "iteration_complete") {
              setEngagement({
                likes: event.engagement?.likes ?? 0,
                reposts: event.engagement?.reposts ?? 0,
                replies: event.engagement?.replies ?? 0,
                engaged: event.engagement?.engaged ?? 0,
                total: event.total ?? agentCount,
              });
            } else if (event.type === "done") {
              setHistory((prev) => {
                setTimeout(() => onNext(event.best_tweet, event.best_score, prev, event.stop_reason ?? "max_iterations"), 0);
                return prev;
              });
            }
          }
        }
      } catch (err: any) {
        if (err.name === "AbortError") return;
        setError(err.message ?? "Unknown error");
        setLoading(false);
      }
    }

    runSimulation();

    return () => {
      controller.abort();
    };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="relative z-10 min-h-screen w-full flex flex-col"
    >
      {/* Top bar */}
      <div className="flex items-center justify-between px-6 pt-6 pb-4 flex-shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              abortRef.current?.abort();
              onBack();
            }}
            className="w-8 h-8 rounded-full flex items-center justify-center transition-colors"
            style={{
              background: dark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)",
            }}
          >
            <svg
              className="w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              style={{ color: textMuted }}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </button>

          <div className="flex gap-1.5">
            {[1, 2, 3, 4].map((s) => (
              <div
                key={s}
                className="h-1 rounded-full transition-all duration-300"
                style={{
                  width: s === 4 ? 24 : 8,
                  background:
                    s === 4
                      ? accent
                      : dark
                      ? "rgba(255,255,255,0.12)"
                      : "rgba(0,0,0,0.12)",
                }}
              />
            ))}
          </div>
        </div>

        {/* Live indicator */}
        <AnimatePresence>
          {!loading && !error && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full"
              style={{
                background: dark
                  ? "rgba(249,115,22,0.1)"
                  : "rgba(234,88,12,0.06)",
                border: dark
                  ? "1px solid rgba(249,115,22,0.2)"
                  : "1px solid rgba(234,88,12,0.12)",
              }}
            >
              <motion.div
                animate={{ opacity: [1, 0.3, 1] }}
                transition={{ duration: 1.4, repeat: Infinity }}
                className="w-1.5 h-1.5 rounded-full"
                style={{ background: accent }}
              />
              <span
                className="text-xs font-semibold uppercase tracking-wider"
                style={{ color: accent }}
              >
                Simulating
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Error state */}
      {error && (
        <div className="flex-1 flex items-center justify-center px-6">
          <div
            className="rounded-3xl p-8 max-w-md w-full text-center"
            style={{ background: cardBg, border: cardBorder }}
          >
            <div className="text-4xl mb-4">⚠️</div>
            <p
              className="text-base font-semibold mb-2"
              style={{ color: textPrimary }}
            >
              Simulation failed
            </p>
            <p className="text-sm mb-6" style={{ color: textMuted }}>
              {error}
            </p>
            <button
              onClick={onBack}
              className="h-10 px-6 font-medium rounded-xl text-sm"
              style={{ background: accent, color: "#fff" }}
            >
              Go back
            </button>
          </div>
        </div>
      )}

      {/* Loading state */}
      {loading && !error && (
        <div className="flex-1 flex items-center justify-center px-6">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <motion.div
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="text-5xl mb-6"
            >
              🧠
            </motion.div>
            <p
              className="text-2xl font-bold mb-2"
              style={{ color: textPrimary }}
            >
              Generating {agentCount.toLocaleString()} personas...
            </p>
            <p className="text-base" style={{ color: textMuted }}>
              Building your synthetic audience. This takes a moment.
            </p>
            <div className="flex items-center justify-center gap-2 mt-8">
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  animate={{ scale: [1, 1.3, 1], opacity: [0.4, 1, 0.4] }}
                  transition={{
                    duration: 1,
                    repeat: Infinity,
                    delay: i * 0.2,
                  }}
                  className="w-2 h-2 rounded-full"
                  style={{ background: accent }}
                />
              ))}
            </div>
          </motion.div>
        </div>
      )}

      {/* Main split-screen content */}
      {!loading && !error && (
        <div className="flex-1 grid grid-cols-2 gap-6 px-6 pb-6 min-h-0">
          {/* LEFT: Tweet card */}
          <div className="flex flex-col gap-5 min-h-0">
            <TweetCard
              tweetText={currentTweet}
              iteration={currentIteration}
              totalIterations={iterations}
              engagement={engagement}
              dark={dark}
            />
          </div>

          {/* RIGHT: Notification feed */}
          <div className="flex flex-col min-h-0">
            <div className="flex items-center justify-between mb-4">
              <p
                className="text-xs font-semibold uppercase tracking-widest"
                style={{ color: textDim }}
              >
                Live reactions
              </p>
              <AnimatePresence mode="wait">
                {notifications.length > 0 && (
                  <motion.span
                    key={notifications.length}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-xs tabular-nums px-2 py-0.5 rounded-full font-medium"
                    style={{
                      background: dark
                        ? "rgba(249,115,22,0.12)"
                        : "rgba(234,88,12,0.07)",
                      color: accent,
                    }}
                  >
                    {notifications.length}
                  </motion.span>
                )}
              </AnimatePresence>
            </div>

            <div className="flex-1 overflow-hidden relative">
              {/* Fade mask at bottom */}
              <div
                className="absolute bottom-0 left-0 right-0 h-16 z-10 pointer-events-none"
                style={{
                  background: `linear-gradient(to top, ${bg}, transparent)`,
                }}
              />

              <div className="h-full overflow-y-auto pr-1 scrollbar-hide">
                <motion.div
                  layout
                  className="flex flex-col gap-2"
                >
                  <AnimatePresence initial={false}>
                    {notifications.map((notif) => (
                      <NotificationItem
                        key={notif.id}
                        notification={notif}
                        dark={dark}
                      />
                    ))}
                  </AnimatePresence>

                  {notifications.length === 0 && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex flex-col items-center justify-center py-16 text-center"
                    >
                      <motion.div
                        animate={{ opacity: [0.3, 0.7, 0.3] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="text-3xl mb-3"
                      >
                        👀
                      </motion.div>
                      <p className="text-sm" style={{ color: textDim }}>
                        Waiting for agents to react...
                      </p>
                    </motion.div>
                  )}
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
