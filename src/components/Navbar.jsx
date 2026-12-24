import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { BookOpen, FileText } from "lucide-react";

const Navbar = () => {
  return (
    <header className="relative w-full z-50 font-mono" id="navbar">
      {/* Top glowing data stream line */}

      <nav className="flex items-center justify-between py-5 px-4 sm:px-8 ">
        {/* Logo Section / Server Identity */}
        <div className="flex flex-shrink-0 items-center gap-4 group">
          <a
            href="/"
            aria-label="Home"
            className="group relative inline-flex items-baseline gap-1 px-1"
          >
            <span className="font-display text-2xl font-semibold tracking-tight text-slate-100 group-hover:text-white transition-colors">
              Rabin
            </span>
            <span className="text-indigo-500 text-2xl leading-none">.</span>
            <span className="absolute -bottom-1 left-1 h-px w-0 bg-indigo-500 transition-all duration-500 group-hover:w-[calc(100%-0.5rem)]" />
          </a>
        </div>

        {/* Right Section: Terminal-style social links */}
        <div className="flex items-center justify-center gap-3 text-xl">
          

          <Link
            to="/blogs"
            aria-label="Blog"
            className="group relative flex items-center gap-2 px-3.5 py-1.5 bg-indigo-500/10 border border-indigo-500/40 hover:bg-indigo-500/20 hover:border-indigo-400 text-indigo-300 hover:text-indigo-200 transition-all duration-300 overflow-hidden"
          >
            <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full bg-gradient-to-r from-transparent via-indigo-400/20 to-transparent transition-transform duration-700" />
            <BookOpen className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
            <span className="text-[10px] tracking-widest uppercase font-semibold">
              blog
            </span>
          </Link>

          <a
            href="https://www.linkedin.com/in/rabin-poudel"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
            className="flex items-center gap-2 px-3 py-1.5 bg-slate-900 border border-slate-800 hover:border-indigo-500/50 text-slate-400 hover:text-indigo-400 transition-all duration-300 group"
          >
            <FaLinkedin className="text-indigo-500 group-hover:scale-110 transition-transform" />
            
          </a>

          <a
            href="https://www.github.com/rabinverse"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Github"
            className="flex items-center gap-2 px-3 py-1.5 bg-slate-900 border border-slate-800 hover:border-indigo-500/50 text-slate-400 hover:text-indigo-400 transition-all duration-300 group"
          >
            <motion.div
              animate={{
                y: [0, -4, 0],
                filter: [
                  "drop-shadow(0 0 2px rgba(99,102,241,0.4))",
                  "drop-shadow(0 0 8px rgba(99,102,241,1))",
                  "drop-shadow(0 0 2px rgba(99,102,241,0.4))",
                ],
              }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            >
              <FaGithub className="text-indigo-500 group-hover:scale-110 transition-transform" />
            </motion.div>
           
          </a>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
