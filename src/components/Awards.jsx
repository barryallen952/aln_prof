import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";
import { Trophy, ExternalLink, Award as AwardIcon, X } from "lucide-react";
import { awards } from "../constants/honorsData";

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

// A cross-origin frame can't report failure, so the readable version sits
// behind it: LinkedIn covers this when it loads, and when it's blocked the
// visitor still gets the award and a link.
const PostEmbed = ({ award }) => {
  // Brave Shields blocks LinkedIn embeds at the network layer. A blocked iframe
  // still fires `load` — on an empty document — so onLoad alone would hide the
  // fallback and leave a blank 400px panel. Probe the host first and only mount
  // the iframe when the request actually gets through.
  const [reachable, setReachable] = useState(null); // null = probing
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const settle = (value) => {
      if (!cancelled) setReachable(value);
    };
    const timer = setTimeout(() => settle(false), 6000);
    fetch(award.embed, { method: "HEAD", mode: "no-cors", cache: "no-store" })
      .then(() => settle(true))
      .catch(() => settle(false))
      .finally(() => clearTimeout(timer));
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [award.embed]);

  const showEmbed = reachable === true;
  const showFallback = !(showEmbed && loaded);

  return (
    <div className="w-full lg:w-[360px] shrink-0">
      <div className="border border-slate-800 bg-slate-950">
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-3 py-1.5">
          <span className="text-[9px] uppercase tracking-[0.18em] text-slate-500">
            original post
          </span>
          <a
            href={award.link}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[9px] uppercase tracking-[0.18em] text-indigo-400 hover:text-indigo-300 transition-colors"
          >
            open →
          </a>
        </div>

        <div className="relative h-[400px]">
          <div
            aria-hidden={!showFallback || undefined}
            className={`absolute inset-0 flex flex-col justify-center gap-2 px-5 ${
              showFallback ? "" : "invisible"
            }`}
          >
            <p className="font-display text-lg font-semibold text-slate-100">
              {award.title}
            </p>
            <p className="text-[11px] text-indigo-300/80">
              {award.event} · {award.period}
            </p>
            <a
              href={award.link}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1.5 self-start text-[11px] text-indigo-400 hover:text-indigo-300 transition-colors"
            >
              Read on LinkedIn <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          {showEmbed && (
            <iframe
              src={award.embed}
              title={`${award.title}, ${award.event} — original post`}
              loading="lazy"
              onLoad={() => setLoaded(true)}
              className="absolute inset-0 w-full h-full border-0"
              allowFullScreen
            />
          )}
        </div>
      </div>
    </div>
  );
};

const CertificateModal = ({ award, onClose }) => {
  useEffect(() => {
    if (!award) return undefined;
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [award, onClose]);

  if (!award) return null;

  return (
    <div
      className="fixed inset-0 z-[120] flex items-start justify-center overflow-y-auto bg-slate-950/90 backdrop-blur-sm p-4 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label={`${award.title} certificate`}
      onClick={onClose}
    >
      <div
        className="my-auto w-full max-w-3xl bg-slate-950 border border-indigo-500/40"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-4 py-2">
          <span className="text-[10px] uppercase tracking-[0.18em] text-slate-500">
            certificate
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex items-center justify-center w-7 h-7 border border-slate-800 hover:border-indigo-500/50 text-slate-400 hover:text-indigo-300 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-7">
          <img
            src={award.certificate}
            alt={`${award.title} certificate, ${award.event}`}
            className="block w-full border border-slate-800"
          />

          {award.issuedBy && (
            <p className="mt-6 text-[10px] uppercase tracking-[0.18em] text-indigo-400/80">
              Issued by {award.issuedBy}
            </p>
          )}
          <p className="mt-2 text-slate-300 text-sm leading-relaxed">
            {award.certificateCaption}
          </p>
          <p className="mt-3 text-slate-500 text-[13px] leading-relaxed">
            {award.description}
          </p>
        </div>
      </div>
    </div>
  );
};

const Awards = () => {
  const [certificate, setCertificate] = useState(null);
  const [ref, inView] = useInView({ triggerOnce: true, threshold: 0.1 });

  return (
    <section className="relative py-24 px-4 sm:px-8 font-mono" id="awards">
      <motion.div
        className="max-w-4xl mx-auto"
        ref={ref}
        initial="hidden"
        animate={inView ? "visible" : "hidden"}
        variants={{ visible: { transition: { staggerChildren: 0.08 } } }}
      >
        <motion.div variants={itemVariants} className="mb-14">
          <div className="flex items-center gap-2 text-indigo-500 text-[10px] tracking-widest uppercase mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
            awards.log
          </div>
          <h2 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-slate-100">
            Awards & Honors
          </h2>
        </motion.div>

        <div className="flex flex-col gap-12">
          {awards.map((award) => (
            <motion.div
              key={`${award.title}-${award.event}`}
              variants={itemVariants}
              className="group relative pl-8"
            >
              <span className="absolute left-0 top-1 text-indigo-400">
                <Trophy className="w-4 h-4" />
              </span>

              <div className="flex flex-col lg:flex-row lg:items-start gap-8">
                <div className="flex-1">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-indigo-400/70 mb-1.5">
                    {award.period}
                  </p>
                  <h3 className="font-display text-xl font-semibold text-slate-100 leading-tight">
                    {award.title}
                  </h3>
                  <p className="mt-0.5 text-indigo-300/80 text-xs">
                    {award.event}
                    {award.issuer ? ` · ${award.issuer}` : ""} · {award.scope}
                  </p>
                  <p className="mt-3 text-slate-500 text-[13px] leading-relaxed">
                    {award.description}
                  </p>

                  {award.certificate && (
                    <button
                      type="button"
                      onClick={() => setCertificate(award)}
                      className="group/cert relative mt-4 inline-flex items-center gap-2 overflow-hidden border border-indigo-500/40 text-indigo-300 hover:bg-indigo-500/10 hover:border-indigo-400 px-3 py-1.5 text-[10px] uppercase tracking-[0.18em] transition-colors"
                    >
                      {/* a band of light crossing the button, left to right */}
                      <span
                        aria-hidden="true"
                        className="animate-sheen pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-indigo-300/30 to-transparent"
                      />
                      <AwardIcon className="relative w-3.5 h-3.5" />
                      <span className="relative">Certificate</span>
                    </button>
                  )}

                  {award.tags?.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {award.tags.map((tag) => (
                        <span
                          key={tag}
                          className="text-[9px] uppercase tracking-[0.12em] px-1.5 py-0.5 border border-indigo-950 text-indigo-500"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {award.embed && <PostEmbed award={award} />}
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      <CertificateModal
        award={certificate}
        onClose={() => setCertificate(null)}
      />
    </section>
  );
};

export default Awards;
