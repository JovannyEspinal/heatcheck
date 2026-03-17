"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import NetworkBackground from "@/components/NetworkBackground";
import HowItWorks from "@/components/HowItWorks";
import StepAudience from "@/components/StepAudience";
import StepAPIKey from "@/components/StepAPIKey";
import StepSimulation from "@/components/StepSimulation";
import StepResults from "@/components/StepResults";

export default function Home() {
  const [step, setStep] = useState(1);
  const [tweet, setTweet] = useState("");
  const [audience, setAudience] = useState("");
  const [agentCount, setAgentCount] = useState(100);
  const [iterations, setIterations] = useState(20);
  const [postingStyles, setPostingStyles] = useState<string[]>(["Mixed"]);
  const [apiKey, setApiKey] = useState("");
  const [simHistory, setSimHistory] = useState<any[]>([]);
  const [bestTweet, setBestTweet] = useState("");
  const [bestScore, setBestScore] = useState(0);
  const [stopReason, setStopReason] = useState("");
  const [dark, setDark] = useState(true);

  return (
    <div
      className="relative min-h-screen overflow-hidden transition-colors duration-700"
      style={{ background: dark ? "#0c0a09" : "#f8f7f4" }}
    >
      <NetworkBackground dark={dark} />

      {/* Theme toggle */}
      <button
        onClick={() => setDark((d) => !d)}
        className="fixed top-5 right-5 z-20 w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300"
        style={{
          background: dark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)",
          border: dark ? "1px solid rgba(255,255,255,0.1)" : "1px solid rgba(0,0,0,0.08)",
        }}
      >
        {dark ? (
          <svg className="w-4 h-4 text-amber-300" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707M12 8a4 4 0 100 8 4 4 0 000-8z" />
          </svg>
        ) : (
          <svg className="w-4 h-4 text-stone-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
          </svg>
        )}
      </button>

      <div className={`relative z-10 min-h-screen flex flex-col items-center justify-center px-6 pb-16 ${step > 1 ? "hidden" : ""}`}>
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-8 transition-colors duration-700"
          style={{
            border: dark ? "1px solid rgba(251,146,60,0.2)" : "1px solid #fed7aa",
            background: dark ? "rgba(251,146,60,0.08)" : "#fff7ed",
          }}
        >
          <div className="w-1.5 h-1.5 rounded-full bg-orange-400 animate-pulse" />
          <span className="text-xs font-medium" style={{ color: dark ? "#fb923c" : "#ea580c" }}>
            847 agents in the network
          </span>
        </motion.div>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-6xl font-bold text-center mb-4 tracking-tight transition-colors duration-700"
          style={{ color: dark ? "#fafaf9" : "#1c1917" }}
        >
          Test your tweet before<br />the world does.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-xl text-center mb-12 max-w-lg transition-colors duration-700"
          style={{ color: dark ? "#a8a29e" : "#78716c" }}
        >
          Paste it. Watch it move through a live social graph. See what survives.
        </motion.p>

        {/* Input card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="w-full max-w-2xl"
        >
          <div
            className="rounded-2xl overflow-hidden"
            style={{
              background: dark ? "#000000" : "#ffffff",
              border: dark ? "1px solid rgba(255,255,255,0.12)" : "1px solid #e2e8f0",
              boxShadow: dark
                ? "0 0 0 1px rgba(255,255,255,0.04), 0 20px 40px rgba(0,0,0,0.6)"
                : "0 4px 24px rgba(0,0,0,0.08)",
            }}
          >
            {/* Compose area */}
            <div className="px-4 pt-4">
              <div className="flex items-start gap-3">
                {/* Avatar */}
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-white text-sm flex-shrink-0 mt-0.5"
                  style={{ background: "#f97316" }}
                >
                  Y
                </div>

                <div className="flex-1 min-w-0">
                  {/* Everyone pill */}
                  <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full mb-3" style={{ border: "1px solid #f97316" }}>
                    <span className="text-xs font-bold" style={{ color: "#f97316" }}>Everyone</span>
                    <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                      <path d="M2.5 3.75L5 6.25L7.5 3.75" stroke="#f97316" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>

                  {/* Textarea */}
                  <textarea
                    value={tweet}
                    onChange={(e) => setTweet(e.target.value)}
                    placeholder="What's happening?"
                    rows={4}
                    className="w-full bg-transparent text-lg resize-none outline-none leading-relaxed"
                    style={{ color: dark ? "#e7e5e4" : "#0f172a" }}
                  />

                  {/* Everyone can reply */}
                  <div className="flex items-center gap-1.5 mb-4">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="#f97316">
                      <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z" />
                    </svg>
                    <span className="text-xs font-semibold" style={{ color: "#f97316" }}>Everyone can reply</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Divider */}
            <div style={{ borderTop: dark ? "1px solid rgba(255,255,255,0.08)" : "1px solid #f1f5f9" }} />

            {/* Toolbar */}
            <div className="flex items-center justify-between px-4 py-2.5">
              {/* Media icons */}
              <div className="flex items-center gap-3.5 pl-[52px]">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#f97316" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.65 }}>
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <polyline points="21 15 16 10 5 21" />
                </svg>
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#f97316" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.65 }}>
                  <polygon points="23 7 16 12 23 17 23 7" />
                  <rect x="1" y="5" width="15" height="14" rx="2" />
                </svg>
              </div>

              {/* Right: char count + Post button */}
              <div className="flex items-center gap-3">
<button
                  disabled={tweet.trim().length === 0}
                  onClick={() => setStep(2)}
                  className="h-9 px-5 font-bold rounded-full text-sm transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed"
                  style={{
                    background: tweet.trim().length > 0 ? "#f97316" : (dark ? "rgba(255,255,255,0.12)" : "#e2e8f0"),
                    color: tweet.trim().length > 0 ? "#fff" : (dark ? "#6b7280" : "#94a3b8"),
                  }}
                >
                  Post
                </button>
              </div>
            </div>
          </div>

          <p
            className="text-center text-sm mt-4 transition-colors duration-700"
            style={{ color: dark ? "#57534e" : "#a8a29e" }}
          >
            ~3 min · social graph simulation · your OpenAI key
          </p>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.8 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        >
          <span
            className="text-xs uppercase tracking-widest transition-colors duration-700"
            style={{ color: dark ? "#57534e" : "#c7c3be" }}
          >
            How it works
          </span>
          <motion.div
            animate={{ y: [0, 6, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            <svg
              className="w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              style={{ color: dark ? "#57534e" : "#c7c3be" }}
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </motion.div>
        </motion.div>
      </div>

      {step === 1 && <HowItWorks dark={dark} />}

      <AnimatePresence>
        {step === 2 && (
          <StepAudience
            dark={dark}
            onBack={() => setStep(1)}
            onNext={(a, count, iters, styles) => {
              setAudience(a);
              setAgentCount(count);
              setIterations(iters);
              setPostingStyles(styles);
              setStep(3);
            }}
          />
        )}
        {step === 3 && (
          <StepAPIKey
            dark={dark}
            onBack={() => setStep(2)}
            onNext={(key) => {
              setApiKey(key);
              setStep(4);
            }}
          />
        )}
        {step === 4 && (
          <StepSimulation
            dark={dark}
            tweet={tweet}
            audience={audience}
            agentCount={agentCount}
            iterations={iterations}
            postingStyles={postingStyles}
            apiKey={apiKey}
            onNext={(best, score, history, reason) => {
              setBestTweet(best);
              setBestScore(score);
              setSimHistory(history);
              setStopReason(reason);
              setStep(5);
            }}
            onBack={() => setStep(3)}
          />
        )}
        {step === 5 && (
          <StepResults
            dark={dark}
            bestTweet={bestTweet}
            bestScore={bestScore}
            history={simHistory}
            originalTweet={tweet}
            stopReason={stopReason}
            onRestart={() => {
              setStep(1);
              setTweet("");
              setSimHistory([]);
              setBestTweet("");
              setBestScore(0);
            }}
          />
        )}
      </AnimatePresence>

      {/* Attribution footer */}
      <div className="relative z-10 w-full text-center pb-6">
        <p className="text-xs" style={{ color: dark ? "#3f3f46" : "#c7c3be" }}>
          inspired by{" "}
          <a href="https://github.com/camel-ai/oasis" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:opacity-70 transition-opacity">OASIS</a>
          {" & "}
          <a href="https://github.com/karpathy/autoresearch" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:opacity-70 transition-opacity">autoresearch</a>
          {" ❤️"}
        </p>
      </div>
    </div>
  );
}
