"use client";

import { useState } from "react";
import { motion } from "framer-motion";

const PRESETS = [
  "General audience",
  "Tech Twitter",
  "Startup founders",
  "Crypto / Web3",
  "Marketing & growth",
  "AI researchers",
];

const POSTING_STYLES = [
  "Mixed",
  "Lurkers",
  "Reply guys",
  "Thought leaders",
  "Shitposters",
];


interface StepAudienceProps {
  dark: boolean;
  onNext: (audience: string, agentCount: number, iterations: number, styles: string[]) => void;
  onBack: () => void;
}

export default function StepAudience({ dark, onNext, onBack }: StepAudienceProps) {
  const [audience, setAudience] = useState("General audience");
  const [agentCount, setAgentCount] = useState(100);
  const [iterations, setIterations] = useState(20);
  const [selectedStyles, setSelectedStyles] = useState<string[]>(["Mixed"]);

  const cardBg = dark ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.85)";
  const cardBorder = dark ? "1px solid rgba(255,255,255,0.08)" : "1px solid #e7e5e4";
  const textPrimary = dark ? "#fafaf9" : "#1c1917";
  const textMuted = dark ? "#a8a29e" : "#78716c";
  const textDim = dark ? "#57534e" : "#a8a29e";
  const accent = dark ? "#f97316" : "#ea580c";
  const divider = dark ? "rgba(255,255,255,0.06)" : "#f5f5f4";

  return (
    <motion.div
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -30 }}
      transition={{ duration: 0.4 }}
      className="relative z-10 min-h-screen flex flex-col items-center justify-center px-6 py-16"
    >
      <div className="w-full max-w-2xl">
        {/* Step indicator */}
        <div className="flex items-center gap-3 mb-10">
          <button
            onClick={onBack}
            className="w-8 h-8 rounded-full flex items-center justify-center transition-colors"
            style={{ background: dark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)" }}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" style={{ color: textMuted }}>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div className="flex gap-1.5">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className="h-1 rounded-full transition-all duration-300"
                style={{
                  width: s === 2 ? 24 : 8,
                  background: s === 2 ? accent : (dark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.12)"),
                }}
              />
            ))}
          </div>
        </div>

        {/* Header */}
        <div className="mb-8">
          <h2
            className="text-4xl font-bold tracking-tight mb-3"
            style={{ color: textPrimary }}
          >
            Who are you trying to reach?
          </h2>
          <p className="text-lg" style={{ color: textMuted }}>
            Describe your target audience. We'll generate synthetic personas to simulate how they'd react.
          </p>
        </div>

        {/* Audience input card */}
        <div
          className="rounded-3xl p-6 mb-4 transition-all duration-700"
          style={{ background: cardBg, border: cardBorder, backdropFilter: "blur(16px)" }}
        >
          {/* Presets */}
          <div className="flex flex-wrap gap-2 mb-4">
            {PRESETS.map((preset) => (
              <button
                key={preset}
                onClick={() => setAudience(preset)}
                className="px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-200"
                style={{
                  background: audience === preset
                    ? (dark ? "rgba(249,115,22,0.2)" : "rgba(234,88,12,0.1)")
                    : (dark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)"),
                  border: audience === preset
                    ? `1px solid ${dark ? "rgba(249,115,22,0.4)" : "rgba(234,88,12,0.3)"}`
                    : `1px solid ${dark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)"}`,
                  color: audience === preset ? accent : textMuted,
                }}
              >
                {preset}
              </button>
            ))}
          </div>

          {/* Text input */}
          <input
            value={audience}
            onChange={(e) => setAudience(e.target.value)}
            placeholder="e.g. B2B SaaS founders who care about AI..."
            className="w-full bg-transparent text-base outline-none leading-relaxed"
            style={{ color: textPrimary }}
          />

          <div
            className="mt-4 pt-4"
            style={{ borderTop: `1px solid ${divider}` }}
          >
            <p className="text-xs font-medium uppercase tracking-widest mb-3" style={{ color: textDim }}>
              Posting style mix
            </p>
            <div className="flex flex-wrap gap-2">
              {POSTING_STYLES.map((style) => {
                const active = selectedStyles.includes(style);
                return (
                  <button
                    key={style}
                    onClick={() => {
                      if (style === "Mixed") {
                        setSelectedStyles(["Mixed"]);
                      } else {
                        setSelectedStyles((prev) => {
                          const without = prev.filter((s) => s !== "Mixed");
                          return without.includes(style)
                            ? without.filter((s) => s !== style) || ["Mixed"]
                            : [...without, style];
                        });
                      }
                    }}
                    className="px-3 py-1 rounded-full text-xs transition-all duration-200"
                    style={{
                      background: active
                        ? (dark ? "rgba(249,115,22,0.15)" : "rgba(234,88,12,0.08)")
                        : (dark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)"),
                      border: active
                        ? `1px solid ${dark ? "rgba(249,115,22,0.3)" : "rgba(234,88,12,0.2)"}`
                        : `1px solid ${dark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)"}`,
                      color: active ? accent : textDim,
                    }}
                  >
                    {style}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Agent count + cost card */}
        <div
          className="rounded-3xl p-6 mb-6 transition-all duration-700"
          style={{ background: cardBg, border: cardBorder, backdropFilter: "blur(16px)" }}
        >
          <div className="flex items-center justify-between mb-2">
            <p className="text-base font-semibold" style={{ color: textPrimary }}>
              Simulation size
            </p>
            <span className="text-2xl font-bold tabular-nums" style={{ color: accent }}>
              {agentCount.toLocaleString()}
            </span>
          </div>

          <p className="text-sm mb-5" style={{ color: textMuted }}>
            Larger = more accurate results. 100 is a good starting point.
          </p>

          {/* Slider */}
          <input
            type="range"
            min={10}
            max={100}
            step={10}
            value={agentCount}
            onChange={(e) => setAgentCount(Number(e.target.value))}
            className="w-full h-1.5 rounded-full appearance-none cursor-pointer mb-6"
            style={{
              background: `linear-gradient(to right, ${accent} ${((agentCount - 10) / 90) * 100}%, ${dark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)"} ${((agentCount - 10) / 90) * 100}%)`,
            }}
          />

          {/* Tick marks */}
          <div className="flex justify-between mb-6">
            {[10, 30, 50, 70, 100].map((v) => (
              <span key={v} className="text-xs tabular-nums" style={{ color: textDim }}>
                {v}
              </span>
            ))}
          </div>

          {/* Iterations slider */}
          <div className="flex items-center justify-between mb-2">
            <p className="text-base font-semibold" style={{ color: textPrimary }}>
              Max iterations
            </p>
            <span className="text-2xl font-bold tabular-nums" style={{ color: accent }}>
              {iterations}
            </span>
          </div>
          <p className="text-sm mb-5" style={{ color: textMuted }}>
            More iterations = more refinement passes.
          </p>
          <input
            type="range"
            min={1}
            max={20}
            step={1}
            value={iterations}
            onChange={(e) => setIterations(Number(e.target.value))}
            className="w-full h-1.5 rounded-full appearance-none cursor-pointer mb-6"
            style={{
              background: `linear-gradient(to right, ${accent} ${((iterations - 1) / 19) * 100}%, ${dark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)"} ${((iterations - 1) / 19) * 100}%)`,
            }}
          />
          <div className="flex justify-between mb-6">
            {[1, 5, 10, 15, 20].map((v) => (
              <span key={v} className="text-xs tabular-nums" style={{ color: textDim }}>
                {v}
              </span>
            ))}
          </div>

          {/* Cost breakdown */}
          <div
            className="rounded-2xl p-4 flex items-center justify-between"
            style={{
              background: dark ? "rgba(249,115,22,0.06)" : "rgba(234,88,12,0.04)",
              border: `1px solid ${dark ? "rgba(249,115,22,0.12)" : "rgba(234,88,12,0.08)"}`,
            }}
          >
            <p className="text-sm font-semibold" style={{ color: accent }}>
              Estimated cost
            </p>
            <p className="text-lg font-bold tabular-nums" style={{ color: textPrimary }}>
              &lt;$1
            </p>
          </div>
        </div>

        {/* CTA */}
        <div className="flex items-center justify-between">
          <p className="text-sm" style={{ color: textDim }}>
            Costs billed to your OpenAI key
          </p>
          <button
            disabled={audience.trim().length === 0}
            onClick={() => onNext(audience, agentCount, iterations, selectedStyles)}
            className="h-12 px-8 font-medium rounded-2xl text-base transition-all duration-200 flex items-center gap-2 disabled:opacity-30 disabled:cursor-not-allowed"
            style={{ background: dark ? "#f97316" : "#1c1917", color: "#fff" }}
          >
            Enter OpenAI key
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </button>
        </div>
      </div>
    </motion.div>
  );
}
