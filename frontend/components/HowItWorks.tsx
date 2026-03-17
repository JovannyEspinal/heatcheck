"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";

const STEPS = [
  {
    number: "01",
    title: "Paste your tweet",
    description: "Rough draft, finished copy, shower thought. Doesn't matter. Just paste it.",
    stat: "280 chars max",
  },
  {
    number: "02",
    title: "It enters the network",
    description: "Agents follow each other. Opinions spread. A post that dies in one cluster might explode in another. That's the part no number of independent evaluations can simulate.",
    stat: "social graph",
  },
  {
    number: "03",
    title: "Quality score",
    description: "Each round scores engagement by depth, not volume. A pure repost outweighs ten generic likes. The loop exists to push that number up.",
    stat: "quality score",
  },
  {
    number: "04",
    title: "Rewrite, repeat",
    description: "An LLM reads the replies and rewrites the tweet for the next round. Stops when it plateaus.",
    stat: "n iterations",
  },
  {
    number: "05",
    title: "The final tweet",
    description: "Every version, every diff, the full spread curve. The tweet that scored highest is at the top — one click to copy.",
    stat: "1 final tweet",
  },
];

function Step({ step, index, dark, isLast }: {
  step: typeof STEPS[0];
  index: number;
  dark: boolean;
  isLast: boolean;
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: false, margin: "-80px" });

  return (
    <div ref={ref} className="flex gap-8 items-start">
      {/* Left: wire + node */}
      <div className="flex flex-col items-center flex-shrink-0" style={{ width: 40 }}>
        {/* Node */}
        <motion.div
          animate={inView ? {
            scale: [1, 1.3, 1],
            boxShadow: dark
              ? ["0 0 0px rgba(249,115,22,0)", "0 0 24px rgba(249,115,22,0.8)", "0 0 12px rgba(249,115,22,0.4)"]
              : ["0 0 0px rgba(234,88,12,0)", "0 0 20px rgba(234,88,12,0.5)", "0 0 8px rgba(234,88,12,0.2)"],
          } : {
            scale: 1,
            boxShadow: "0 0 0px rgba(249,115,22,0)",
          }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="w-10 h-10 rounded-full flex items-center justify-center relative z-10 transition-colors duration-700"
          style={{
            background: inView
              ? (dark ? "rgba(249,115,22,0.2)" : "rgba(234,88,12,0.1)")
              : (dark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)"),
            border: inView
              ? (dark ? "1.5px solid rgba(249,115,22,0.6)" : "1.5px solid rgba(234,88,12,0.4)")
              : (dark ? "1.5px solid rgba(255,255,255,0.08)" : "1.5px solid rgba(0,0,0,0.08)"),
          }}
        >
          {/* Inner dot */}
          <motion.div
            animate={inView ? { scale: 1, opacity: 1 } : { scale: 0.4, opacity: 0.3 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="w-2.5 h-2.5 rounded-full"
            style={{ background: inView ? (dark ? "#f97316" : "#ea580c") : (dark ? "#57534e" : "#d6d3d1") }}
          />
        </motion.div>

        {/* Wire to next node */}
        {!isLast && (
          <div className="flex-1 w-px mt-1" style={{ minHeight: 80, background: dark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)" }}>
            <motion.div
              className="w-full"
              animate={inView ? { height: "100%", opacity: 1 } : { height: "0%", opacity: 0 }}
              transition={{ duration: 0.8, delay: 0.3, ease: "easeInOut" }}
              style={{ background: dark ? "linear-gradient(to bottom, rgba(249,115,22,0.5), rgba(249,115,22,0.05))" : "linear-gradient(to bottom, rgba(234,88,12,0.3), rgba(234,88,12,0.02))" }}
            />
          </div>
        )}
      </div>

      {/* Right: content */}
      <motion.div
        animate={inView ? { opacity: 1, x: 0 } : { opacity: 0, x: 20 }}
        transition={{ duration: 0.5, delay: 0.15 }}
        className="flex-1 pb-16"
      >
        {/* Step number */}
        <div className="flex items-center gap-3 mb-3">
          <span
            className="text-xs font-bold tabular-nums uppercase tracking-widest"
            style={{ color: inView ? (dark ? "#f97316" : "#ea580c") : (dark ? "#57534e" : "#d6d3d1") }}
          >
            {step.number}
          </span>
          {/* Stat pill */}
          <span
            className="text-xs px-2.5 py-1 rounded-full font-medium transition-all duration-500"
            style={{
              background: inView
                ? (dark ? "rgba(249,115,22,0.12)" : "rgba(234,88,12,0.06)")
                : (dark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)"),
              color: inView ? (dark ? "#fb923c" : "#ea580c") : (dark ? "#57534e" : "#c7c3be"),
              border: inView
                ? (dark ? "1px solid rgba(249,115,22,0.2)" : "1px solid rgba(234,88,12,0.12)")
                : (dark ? "1px solid rgba(255,255,255,0.06)" : "1px solid rgba(0,0,0,0.06)"),
            }}
          >
            {step.stat}
          </span>
        </div>

        {/* Title — large, decorative number behind it */}
        <div className="relative mb-3">
          <span
            className="absolute -top-6 -left-2 text-8xl font-black select-none pointer-events-none transition-all duration-700"
            style={{
              color: dark ? "rgba(255,255,255,0.02)" : "rgba(0,0,0,0.03)",
              lineHeight: 1,
            }}
          >
            {step.number}
          </span>
          <h3
            className="text-2xl font-bold relative transition-colors duration-700"
            style={{ color: dark ? "#fafaf9" : "#1c1917" }}
          >
            {step.title}
          </h3>
        </div>

        <p
          className="text-base leading-relaxed max-w-lg transition-colors duration-700"
          style={{ color: dark ? "#a8a29e" : "#78716c" }}
        >
          {step.description}
        </p>
      </motion.div>
    </div>
  );
}

interface HowItWorksProps {
  dark: boolean;
}

export default function HowItWorks({ dark }: HowItWorksProps) {
  return (
    <section className="relative z-10 px-6 pb-32">
      {/* Section header */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        viewport={{ once: false, margin: "-80px" }}
        transition={{ duration: 0.6 }}
        className="text-center mb-24"
      >
        <p
          className="text-xs font-semibold uppercase tracking-widest mb-4 transition-colors duration-700"
          style={{ color: dark ? "#f97316" : "#ea580c" }}
        >
          How it works
        </p>
        <h2
          className="text-5xl font-bold tracking-tight transition-colors duration-700"
          style={{ color: dark ? "#fafaf9" : "#1c1917" }}
        >
          A social graph that runs until<br />your tweet stops getting better
        </h2>
      </motion.div>

      {/* Steps — node + wire layout */}
      <div className="max-w-2xl mx-auto">
        {STEPS.map((step, i) => (
          <Step
            key={step.number}
            step={step}
            index={i}
            dark={dark}
            isLast={i === STEPS.length - 1}
          />
        ))}
      </div>

      {/* Bottom CTA */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        viewport={{ once: false, margin: "-60px" }}
        transition={{ duration: 0.6 }}
        className="text-center mt-8"
      >
        <p
          className="text-lg mb-6 transition-colors duration-700"
          style={{ color: dark ? "#a8a29e" : "#78716c" }}
        >
          Open source. Bring your own key.
        </p>
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="h-12 px-8 font-medium rounded-2xl text-base transition-all duration-200 flex items-center gap-2 mx-auto"
          style={{ background: dark ? "#f97316" : "#1c1917", color: "#fff" }}
        >
          Run it
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
          </svg>
        </button>
      </motion.div>
    </section>
  );
}
