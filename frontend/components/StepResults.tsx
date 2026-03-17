"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Dot } from "recharts";

interface IterationResult {
  iteration: number;
  tweet: string;
  spread_rate: number;
  score: number;
  engagement: {
    likes: number;
    reposts: number;
    replies: number;
    engaged: number;
  };
}

function weightedScore(item: IterationResult): number {
  return (item.engagement?.reposts ?? 0) * 3 + (item.engagement?.replies ?? 0) * 2 + (item.engagement?.likes ?? 0);
}

interface StepResultsProps {
  dark: boolean;
  bestTweet: string;
  bestScore: number;
  history: IterationResult[];
  originalTweet: string;
  stopReason: string;
  onRestart: () => void;
}

function SpreadCurve({
  history,
  selectedIndex,
  dark,
  onSelect,
}: {
  history: IterationResult[];
  selectedIndex: number;
  dark: boolean;
  onSelect: (i: number) => void;
}) {
  if (history.length < 2) return null;

  const accent = "#f97316";
  const data = history.map((h, i) => ({ label: `R${h.iteration}`, score: weightedScore(h), index: i }));

  return (
    <ResponsiveContainer width="100%" height={100}>
      <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 8 }}>
        <XAxis
          dataKey="label"
          tick={{ fontSize: 10, fill: dark ? "#57534e" : "#d4d4d8" }}
          tickLine={false}
          axisLine={false}
        />
        <YAxis hide />
        <Tooltip
          content={({ active, payload }) => {
            if (!active || !payload?.length) return null;
            const d = payload[0].payload;
            return (
              <div className="rounded-lg px-2 py-1 text-xs font-semibold" style={{ background: dark ? "#1c1917" : "#fff", border: "1px solid rgba(249,115,22,0.3)", color: accent }}>
                {d.label} · {d.score}
              </div>
            );
          }}
        />
        <Line
          type="monotone"
          dataKey="score"
          stroke={accent}
          strokeWidth={2}
          dot={(props: any) => {
            const { cx, cy, index } = props;
            const isSelected = index === selectedIndex;
            return (
              <circle
                key={index}
                cx={cx}
                cy={cy}
                r={isSelected ? 5 : 3.5}
                fill={isSelected ? accent : (dark ? "#3f3f46" : "#d4d4d8")}
                stroke={isSelected ? (dark ? "#000" : "#fff") : accent}
                strokeWidth={2}
                style={{ cursor: "pointer" }}
                onClick={() => onSelect(index)}
              />
            );
          }}
          activeDot={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

export default function StepResults({
  dark,
  bestTweet,
  bestScore,
  history,
  originalTweet,
  stopReason,
  onRestart,
}: StepResultsProps) {
  const bestIndex = history.reduce(
    (bi, h, i) => (weightedScore(h) > weightedScore(history[bi]) ? i : bi),
    0
  );
  const [selectedIndex, setSelectedIndex] = useState(bestIndex);
  const [copied, setCopied] = useState(false);

  const selected = history[selectedIndex];
  const selectedScore = selected ? weightedScore(selected) : 0;
  const isBestSelected = selectedScore === bestScore;

  const cardBg = dark ? "#000000" : "#ffffff";
  const cardBorder = dark ? "1px solid rgba(255,255,255,0.12)" : "1px solid #e2e8f0";
  const panelBg = dark ? "rgba(255,255,255,0.03)" : "rgba(255,255,255,0.7)";
  const panelBorder = dark ? "1px solid rgba(255,255,255,0.07)" : "1px solid #e7e5e4";
  const textPrimary = dark ? "#e7e5e4" : "#0f172a";
  const textMuted = dark ? "#6b7280" : "#71717a";
  const textDim = dark ? "#3f3f46" : "#d4d4d8";
  const accent = "#f97316";
  const divider = dark ? "rgba(255,255,255,0.08)" : "#f1f5f9";

  const stopLabel = `Completed ${history.length} iteration${history.length === 1 ? "" : "s"}`;

  function handleCopy() {
    navigator.clipboard.writeText(selected?.tweet ?? bestTweet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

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
          <div className="flex gap-1.5">
            {[1, 2, 3, 4, 5].map((s) => (
              <div
                key={s}
                className="h-1 rounded-full"
                style={{
                  width: s === 5 ? 24 : 8,
                  background: s === 5 ? accent : dark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.12)",
                }}
              />
            ))}
          </div>
          <span className="text-xs" style={{ color: textMuted }}>
            {stopLabel}
          </span>
        </div>

        <button
          onClick={onRestart}
          className="h-8 px-4 rounded-full text-xs font-semibold"
          style={{
            background: dark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.05)",
            color: textMuted,
            border: dark ? "1px solid rgba(255,255,255,0.08)" : "1px solid rgba(0,0,0,0.08)",
          }}
        >
          Start over
        </button>
      </div>

      {/* Main */}
      <div className="flex-1 grid grid-cols-2 gap-6 px-6 pb-6 min-h-0">

        {/* LEFT: Selected tweet */}
        <div className="flex flex-col gap-4 min-h-0">
          {/* Header + nav */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest mb-0.5" style={{ color: textMuted }}>
                Round {selected?.iteration ?? 1}
                {isBestSelected && (
                  <span
                    className="ml-2 px-1.5 py-0.5 rounded-full text-xs font-semibold"
                    style={{ background: "rgba(249,115,22,0.12)", color: accent }}
                  >
                    best
                  </span>
                )}
              </p>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-black tabular-nums" style={{ color: accent }}>
                  {selectedScore}
                </span>
                <span className="text-sm" style={{ color: textMuted }}>score</span>
              </div>
            </div>

            {/* Prev / Next */}
            <div className="flex items-center gap-1">
              <button
                disabled={selectedIndex === 0}
                onClick={() => setSelectedIndex((i) => i - 1)}
                className="w-8 h-8 rounded-full flex items-center justify-center transition-all disabled:opacity-30"
                style={{ background: dark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.05)" }}
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" style={{ color: textMuted }}>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <button
                disabled={selectedIndex === history.length - 1}
                onClick={() => setSelectedIndex((i) => i + 1)}
                className="w-8 h-8 rounded-full flex items-center justify-center transition-all disabled:opacity-30"
                style={{ background: dark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.05)" }}
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" style={{ color: textMuted }}>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>

          {/* Tweet card */}
          <motion.div
            className="rounded-2xl overflow-hidden"
            style={{
              background: cardBg,
              border: isBestSelected ? `1px solid rgba(249,115,22,0.35)` : cardBorder,
              boxShadow: dark
                ? "0 0 0 1px rgba(255,255,255,0.04), 0 20px 40px rgba(0,0,0,0.6)"
                : "0 4px 24px rgba(0,0,0,0.08)",
            }}
          >
            <div className="px-4 pt-4">
              <div className="flex items-center gap-2.5 mb-3">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-white text-sm flex-shrink-0"
                  style={{ background: accent }}
                >
                  Y
                </div>
                <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full" style={{ border: `1px solid ${accent}` }}>
                  <span className="text-xs font-bold" style={{ color: accent }}>Everyone</span>
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                    <path d="M2.5 3.75L5 6.25L7.5 3.75" stroke={accent} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              </div>

              <div className="pl-[52px]">
                <AnimatePresence mode="wait">
                  <motion.p
                    key={selectedIndex}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.2 }}
                    className="text-base leading-relaxed whitespace-pre-wrap mb-3"
                    style={{ color: textPrimary }}
                  >
                    {selected?.tweet}
                  </motion.p>
                </AnimatePresence>

                <div className="flex items-center gap-1.5 mb-4">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill={accent}>
                    <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z" />
                  </svg>
                  <span className="text-xs font-semibold" style={{ color: accent }}>Everyone can reply</span>
                </div>
              </div>
            </div>

            <div style={{ borderTop: `1px solid ${divider}` }} />

            {/* Stats + copy */}
            <div className="flex items-center justify-between px-4 py-3">
              <div className="flex items-center gap-5 pl-[52px]">
                <div className="flex flex-col items-center">
                  <span className="text-base font-bold tabular-nums" style={{ color: textPrimary }}>
                    {selected?.engagement?.likes ?? 0}
                  </span>
                  <span className="text-xs" style={{ color: textMuted }}>❤️ likes</span>
                </div>
                <div className="flex flex-col items-center">
                  <span className="text-base font-bold tabular-nums" style={{ color: textPrimary }}>
                    {selected?.engagement?.reposts ?? 0}
                  </span>
                  <span className="text-xs" style={{ color: textMuted }}>🔁 reposts</span>
                </div>
                <div className="flex flex-col items-center">
                  <span className="text-base font-bold tabular-nums" style={{ color: textPrimary }}>
                    {selected?.engagement?.replies ?? 0}
                  </span>
                  <span className="text-xs" style={{ color: textMuted }}>💬 replies</span>
                </div>
              </div>

              <button
                onClick={handleCopy}
                className="h-8 px-4 rounded-full text-sm font-bold transition-all duration-200"
                style={{
                  background: copied ? "rgba(249,115,22,0.15)" : accent,
                  color: copied ? accent : "#fff",
                  border: copied ? "1px solid rgba(249,115,22,0.3)" : "none",
                }}
              >
                <AnimatePresence mode="wait">
                  <motion.span
                    key={copied ? "copied" : "copy"}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.15 }}
                  >
                    {copied ? "Copied!" : "Copy"}
                  </motion.span>
                </AnimatePresence>
              </button>
            </div>
          </motion.div>
        </div>

        {/* RIGHT: History */}
        <div className="flex flex-col min-h-0">
          <p className="text-xs font-semibold uppercase tracking-widest mb-4 flex-shrink-0" style={{ color: textMuted }}>
            All rounds
          </p>

          {/* Spread curve */}
          {history.length >= 2 && (
            <div
              className="rounded-2xl p-4 mb-4 flex-shrink-0"
              style={{ background: panelBg, border: panelBorder, backdropFilter: "blur(12px)" }}
            >
              <SpreadCurve
                history={history}
                selectedIndex={selectedIndex}
                dark={dark}
                onSelect={setSelectedIndex}
              />
            </div>
          )}

          {/* Iteration list */}
          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {history.map((item, i) => {
              const isBest = weightedScore(item) === bestScore;
              const isSelected = i === selectedIndex;
              return (
                <motion.button
                  key={item.iteration}
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 + i * 0.04 }}
                  onClick={() => setSelectedIndex(i)}
                  className="w-full text-left rounded-xl px-4 py-3 transition-all duration-200"
                  style={{
                    background: isSelected
                      ? dark ? "rgba(249,115,22,0.1)" : "rgba(249,115,22,0.06)"
                      : panelBg,
                    border: isSelected
                      ? "1px solid rgba(249,115,22,0.25)"
                      : panelBorder,
                    backdropFilter: "blur(12px)",
                  }}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span
                        className="text-xs font-semibold"
                        style={{ color: isSelected ? accent : textMuted }}
                      >
                        Round {item.iteration}
                      </span>
                      {isBest && (
                        <span
                          className="text-xs px-1.5 py-0.5 rounded-full font-semibold"
                          style={{ background: "rgba(249,115,22,0.12)", color: accent }}
                        >
                          best
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs" style={{ color: textMuted }}>
                        ❤️ {item.engagement?.likes ?? 0} · 🔁 {item.engagement?.reposts ?? 0} · 💬 {item.engagement?.replies ?? 0}
                      </span>
                      <span
                        className="text-sm font-bold tabular-nums"
                        style={{ color: isSelected ? accent : textPrimary }}
                      >
                        {weightedScore(item)}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs leading-relaxed line-clamp-2" style={{ color: textMuted }}>
                    {item.tweet}
                  </p>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
