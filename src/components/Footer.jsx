import { useMemo } from "react";

const Footer = () => {
  const sessionId = useMemo(
    () => Math.random().toString(36).substring(2, 12).toUpperCase(),
    [],
  );

  return (
    <footer className="relative border-t border-slate-800 bg-slate-950 font-mono pt-8 pb-24 md:pb-8 overflow-hidden">
      {/* Background Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#4f46e510_1px,transparent_1px),linear-gradient(to_bottom,#4f46e510_1px,transparent_1px)] bg-[size:2rem_2rem] [mask-image:radial-gradient(ellipse_100%_60%_at_50%_50%,#000_75%,transparent_100%)] pointer-events-none" />

      {/* Top glowing data stream line */}
      <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-indigo-500 to-transparent opacity-50" />

      <div className="container mx-auto px-6 relative z-10 max-w-6xl">
        {/* Bottom Bar */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-slate-500 text-[10px] uppercase tracking-[0.3em]">
            © {new Date().getFullYear()} Rabin Poudel. All rights reserved.
          </p>

          <div className="flex items-center gap-4">
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              aria-label="Go to top"
              className="group flex items-center text-[10px] uppercase tracking-widest text-slate-500 hover:text-indigo-400 border border-slate-800 hover:border-indigo-500/50 rounded-full px-2 py-1.5 transition-colors duration-300"
            >
              <svg
                width="10"
                height="10"
                viewBox="0 0 10 10"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5"
              >
                <path d="M5 8V2M1 5l4-4 4 4" />
              </svg>
              {/* Label stays collapsed until hover, so the arrow reads as one
                  quiet mark and names itself only when reached for */}
              <span className="max-w-0 overflow-hidden whitespace-nowrap opacity-0 transition-all duration-300 ease-out group-hover:ml-2 group-hover:max-w-[80px] group-hover:opacity-100">
                Go to top
              </span>
            </button>

            <div className="text-slate-600 text-[9px] uppercase tracking-[0.3em]">
              SESSION_ID: {sessionId}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
