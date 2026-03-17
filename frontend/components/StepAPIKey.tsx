"use client";

import { useState } from "react";
import { motion } from "framer-motion";

interface StepAPIKeyProps {
  dark: boolean;
  onNext: (apiKey: string) => void;
  onBack: () => void;
}

export default function StepAPIKey({ dark, onNext, onBack }: StepAPIKeyProps) {
  const [apiKey, setApiKey] = useState("");
  const [show, setShow] = useState(false);

  const valid = apiKey.startsWith("sk-") && apiKey.length > 20;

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
                  width: s === 3 ? 24 : 8,
                  background: s === 3 ? accent : (dark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.12)"),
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
            One last thing.
          </h2>
          <p className="text-lg" style={{ color: textMuted }}>
            Your OpenAI key powers the simulation. It's never stored — only used for this run.
          </p>
        </div>

        {/* Key input card */}
        <div
          className="rounded-3xl p-6 mb-4 transition-all duration-700"
          style={{ background: cardBg, border: cardBorder, backdropFilter: "blur(16px)" }}
        >
          <label className="text-xs font-semibold uppercase tracking-widest mb-3 block" style={{ color: textDim }}>
            OpenAI API key
          </label>
          <div className="flex items-center gap-3">
            <input
              type={show ? "text" : "password"}
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="sk-..."
              className="flex-1 bg-transparent text-base outline-none font-mono"
              style={{ color: textPrimary }}
              autoComplete="off"
              spellCheck={false}
            />
            <button
              onClick={() => setShow((s) => !s)}
              className="flex-shrink-0 transition-colors"
              style={{ color: textDim }}
            >
              {show ? (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              )}
            </button>
          </div>

          <div className="mt-4 pt-4" style={{ borderTop: `1px solid ${divider}` }}>
            <div className="flex items-start gap-2">
              <svg className="w-4 h-4 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" style={{ color: textDim }}>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              <p className="text-xs leading-relaxed" style={{ color: textDim }}>
                Sent directly to OpenAI. Never logged, never stored. You can verify this in the source code.
              </p>
            </div>
          </div>
        </div>

        {/* Where to get a key */}
        <div
          className="rounded-2xl px-5 py-4 mb-6 flex items-center gap-3"
          style={{
            background: dark ? "rgba(255,255,255,0.02)" : "rgba(0,0,0,0.02)",
            border: `1px solid ${dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)"}`,
          }}
        >
          <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" style={{ color: textDim }}>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="text-sm" style={{ color: textMuted }}>
            Get your key at{" "}
            <a
              href="https://platform.openai.com/api-keys"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium underline underline-offset-2"
              style={{ color: accent }}
            >
              platform.openai.com/api-keys
            </a>
          </p>
        </div>

        {/* CTA */}
        <div className="flex items-center justify-between">
          <p className="text-sm" style={{ color: textDim }}>
            gpt-4o-mini · your usage, your bill
          </p>
          <button
            disabled={!valid}
            onClick={() => onNext(apiKey)}
            className="h-12 px-8 font-medium rounded-2xl text-base transition-all duration-200 flex items-center gap-2 disabled:opacity-30 disabled:cursor-not-allowed"
            style={{ background: dark ? "#f97316" : "#1c1917", color: "#fff" }}
          >
            Start simulation
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </button>
        </div>
      </div>
    </motion.div>
  );
}
