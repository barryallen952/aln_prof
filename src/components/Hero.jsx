import React from "react";
import profile_pic from "../assets/images/heroimg.jpeg";
import { HERO_CONTENT, HERO_CONTENT_ANS } from "../constants/index.js";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

const containerVarients = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.5, staggerChildren: 0.15 },
  },
};
const childVarients = {
  hidden: { opacity: 0, x: -20 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.5 },
  },
};

// Scroll cue: a mouse that clicks through to the next section, with the wheel
// travelling inside it and the whole thing drifting on a slow loop.
const ScrollIndicator = () => (
  <motion.button
    type="button"
    onClick={() => {
      const el = document.getElementById("about");
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }}
    aria-label="Scroll to the next section"
    className="group mx-auto mt-12 sm:mt-16 lg:mt-24 flex flex-col items-center gap-2 cursor-pointer"
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    transition={{ delay: 1.2, duration: 0.8 }}
  >
    <span className="text-[9px] uppercase tracking-[0.3em] text-slate-600 group-hover:text-indigo-400 transition-colors">
      scroll
    </span>

    <motion.span
      className="relative flex h-9 w-[22px] items-start justify-center rounded-full border border-slate-700 group-hover:border-indigo-400 transition-colors"
      animate={{ y: [0, 5, 0] }}
      transition={{ duration: 2.2, ease: "easeInOut", repeat: Infinity }}
    >
      <motion.span
        className="mt-1.5 block h-1.5 w-1 rounded-full bg-indigo-400"
        animate={{ y: [0, 10, 0], opacity: [1, 0.2, 1] }}
        transition={{ duration: 2.2, ease: "easeInOut", repeat: Infinity }}
      />
    </motion.span>
  </motion.button>
);

const Hero = () => {
  return (
    <section
      className="pb-12 pt-16 lg:pt-24 lg:mb-32 relative font-mono"
      id="hero"
    >
      {/* Matrix / Node background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-indigo-900/10 via-slate-950/80 to-slate-950"></div>
        <div className="absolute right-[10%] top-[20%] w-96 h-96 border-[1px] border-indigo-500/10 rounded-full animate-[spin_60s_linear_infinite]" />
        <div className="absolute right-[15%] top-[25%] w-72 h-72 border-[1px] border-indigo-500/20 rounded-full animate-[spin_40s_linear_infinite_reverse]" />
        <div className="absolute left-[5%] top-[10%] text-[8px] text-indigo-500/20 leading-tight hidden md:block">
          {"[CLS] Rabin Poudel [SEP] Data Engineer [SEP] ML [PAD] [PAD]"}
          <br />
          {"attention_weights = [0.89, 0.92, 0.99, 0.12]"}
          <br />
          {"embedding_dim: 768"}
        </div>
      </div>

      {/* Grid rather than a reversed flex row: on mobile the reading order is
          text -> photo -> buttons, which a single flex row cannot express
          because the buttons sit in the text column on desktop. */}
      <div className="grid grid-cols-1 lg:grid-cols-2 lg:grid-rows-[auto_auto] items-center gap-y-10 lg:gap-x-12 lg:gap-y-8">
        {/* Image Section */}
        <div className="order-2 lg:order-none lg:col-start-2 lg:row-start-1 lg:row-span-2">
          <div className="flex justify-center relative">
            <motion.div
              className="relative p-2"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1 }}
            >
              <div className="relative border border-indigo-500/30 bg-slate-950/50 p-2">
                <div className="group relative overflow-hidden">
                  <motion.div
                    className="absolute top-4 right-4 z-20 bg-slate-950/70 border border-indigo-500/30 px-2 py-1 text-[9px] text-indigo-300/90 backdrop-blur-sm pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                    animate={{ y: [0, -5, 0] }}
                    transition={{
                      duration: 4,
                      ease: "easeInOut",
                      repeat: Infinity,
                    }}
                  >
                    entity: PERSON
                    <br />
                    conf: 0.998
                  </motion.div>
                  <img
                    src={profile_pic}
                    alt="Rabin Poudel"
                    className="w-full max-w-[600px] lg:max-w-[480px] object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Text Section */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={containerVarients}
          className="order-1 lg:order-none lg:col-start-1 lg:row-start-1 flex flex-col items-start"
        >
          <motion.h1
            variants={childVarients}
            className="font-display pb-4 lg:pl-[2px] text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-slate-200"
          >
            <span className="text-slate-400">Hi, I'm</span>{" "}
            <span className="relative inline-block group mt-6">
              Rabin
              <span className="font-mono absolute -top-5 left-0 text-[10px] bg-indigo-500/20 text-indigo-300 px-1 border border-indigo-500/50 rounded-sm uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                B-PER
              </span>
            </span>{" "}
            <span className="relative inline-block group mt-6">
              Poudel
              <span className="font-mono absolute -top-5 left-0 text-[10px] bg-indigo-500/20 text-indigo-300 px-1 border border-indigo-500/50 rounded-sm uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                I-PER
              </span>
            </span>
          </motion.h1>

          <motion.div variants={childVarients} className="mb-8">
            <p className="text-slate-400 text-sm sm:text-base tracking-tight">
              Machine learning engineer
              <span className="text-indigo-500 mx-2">·</span>
              Natural language processing
            </p>
          </motion.div>

          <motion.div
            variants={childVarients}
            className="w-full max-w-lg mb-10 border-l-2 border-indigo-500/50 pl-5 py-1"
          >
            <p className="text-slate-500 text-[10px] uppercase tracking-[0.18em] mb-3">
              Driven by a simple question:
            </p>
            <p className="font-display text-slate-100 text-xl sm:text-2xl leading-snug tracking-tight mb-4">
              {HERO_CONTENT}
            </p>
            <p className="text-slate-400 text-sm leading-relaxed">
              {HERO_CONTENT_ANS}
            </p>
          </motion.div>
        </motion.div>

        {/* Buttons — after the photo on mobile, under the text on desktop */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.75 }}
          className="order-3 lg:order-none lg:col-start-1 lg:row-start-2 flex flex-wrap items-center gap-3 sm:gap-4"
        >
          <Link
            to="/cv"
            className="group flex items-center gap-2 bg-slate-900 border border-slate-700 hover:border-indigo-500 px-6 py-3 text-xs text-slate-300 transition-colors"
          >
            <span className="text-indigo-400 font-bold">View</span>
            <span>CV</span>
            <svg
              className="w-4 h-4 ml-2 text-slate-500 group-hover:text-indigo-400 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="square"
                strokeLinejoin="miter"
                strokeWidth={2}
                d="M7 17L17 7M8 7h9v9"
              />
            </svg>
          </Link>

          <button
            onClick={() => {
              const el = document.getElementById("projects");
              if (el) el.scrollIntoView({ behavior: "smooth" });
            }}
            className="group flex items-center gap-2 bg-indigo-500 hover:bg-indigo-400 text-slate-950 px-6 py-3 text-xs font-bold uppercase tracking-widest transition-colors"
          >
            View my work
            <span className="group-hover:translate-x-1 transition-transform">
              →
            </span>
          </button>
        </motion.div>
      </div>

      <ScrollIndicator />
    </section>
  );
};

export default Hero;
