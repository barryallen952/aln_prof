import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Download, ExternalLink } from "lucide-react";
import { cvLinks } from "../constants/cv.js";

// Same shell as the blog pages, so /cv reads as part of the site rather than
// a bolted-on document viewer.
const CVShell = ({ children }) => (
  <div
    className="min-h-screen bg-slate-950 text-stone-300 antialiased relative overflow-x-hidden font-mono"
    id="cv"
  >
    <div className="fixed inset-0 -z-10">
      <div className="relative h-full w-full bg-slate-950">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#4f4f4f2e_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f2e_1px,transparent_1px)] bg-[size:14px_24px]" />
      </div>
    </div>

    <header className="border-b border-slate-800/70">
      <div className="max-w-5xl mx-auto px-4 sm:px-8 py-5 flex items-center justify-between">
        <Link
          to="/"
          className="font-display text-2xl font-semibold tracking-tight text-slate-100 hover:text-white transition-colors"
        >
          Rabin<span className="text-indigo-500">.</span>
        </Link>
        <Link
          to="/"
          className="flex items-center gap-2 text-[11px] uppercase tracking-widest text-slate-400 hover:text-indigo-300 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Home
        </Link>
      </div>
    </header>

    <main className="max-w-5xl mx-auto px-4 sm:px-8 py-12 sm:py-16 relative z-10">
      {children}
    </main>
  </div>
);

const CV = () => {
  useEffect(() => {
    document.title = "CV - Rabin Poudel";
    return () => {
      document.title = "Rabin Poudel - AI/ML Engineer & NLP Practitioner";
    };
  }, []);

  return (
    <CVShell>
      {/* Buttons, the document, one fallback line. Nothing else — the CV is
          the page, so any heading would just be repeating it. */}
      <div className="flex flex-col sm:flex-row sm:justify-center items-stretch sm:items-center gap-3 mb-6">
        <a
          href={cvLinks.view}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex items-center justify-center gap-2 bg-indigo-500 hover:bg-indigo-400 active:scale-[0.98] text-slate-950 px-6 py-3 text-[11px] font-bold uppercase tracking-widest transition-all"
        >
          View CV
          <ExternalLink className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </a>

        <a
          href={cvLinks.download}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex items-center justify-center gap-2 bg-slate-900 border border-slate-700 hover:border-indigo-500 active:scale-[0.98] text-slate-300 hover:text-indigo-200 px-6 py-3 text-[11px] font-bold uppercase tracking-widest transition-all"
        >
          Download CV
          <Download className="w-3.5 h-3.5 transition-transform group-hover:translate-y-0.5" />
        </a>
      </div>

      <div className="border border-slate-800 bg-slate-900/40 overflow-hidden">
        <iframe
          src={cvLinks.preview}
          title="Rabin Poudel — CV"
          loading="lazy"
          allow="autoplay"
          className="w-full h-[500px] md:h-[800px] block border-0"
        />
      </div>

      <p className="text-slate-500 text-[11px] mt-3 text-center">
        Preview not loading?{" "}
        <a
          href={cvLinks.view}
          target="_blank"
          rel="noopener noreferrer"
          className="text-indigo-400 hover:text-indigo-300 underline underline-offset-2"
        >
          Open the CV on Google Drive
        </a>
        .
      </p>
    </CVShell>
  );
};

export default CV;
