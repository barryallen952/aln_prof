import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";
import { BadgeCheck, ExternalLink } from "lucide-react";
import { certifications } from "../constants/honorsData";
import { socials } from "../constants/index.js";

const LINKEDIN_PROFILE =
  socials.find((s) => s.name === "LinkedIn")?.href ??
  "https://www.linkedin.com/in/rabin-poudel";

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

const Certifications = () => {
  const [ref, inView] = useInView({ triggerOnce: true, threshold: 0.1 });

  return (
    <section
      className="relative py-24 px-4 sm:px-8 font-mono"
      id="certifications"
    >
      <motion.div
        className="max-w-4xl mx-auto"
        ref={ref}
        initial="hidden"
        animate={inView ? "visible" : "hidden"}
        variants={{ visible: { transition: { staggerChildren: 0.06 } } }}
      >
        <motion.div variants={itemVariants} className="mb-14">
          <div className="flex items-center gap-2 text-indigo-500 text-[10px] tracking-widest uppercase mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
            credentials.log
          </div>
          <h2 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-slate-100">
            Licenses & Certifications
          </h2>
        </motion.div>

        <div className="border-t border-slate-800">
          {certifications.map((cert) => (
            <motion.a
              key={cert.title}
              variants={itemVariants}
              href={cert.link}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-start gap-4 border-b border-slate-800 py-5 hover:bg-slate-900/40 transition-colors px-2 -mx-2"
            >
              <BadgeCheck className="w-4 h-4 mt-0.5 shrink-0 text-indigo-400/70 group-hover:text-indigo-400 transition-colors" />

              <div className="flex-1 min-w-0">
                <h3 className="text-slate-200 text-sm font-semibold leading-tight group-hover:text-white transition-colors">
                  {cert.title}
                </h3>
                <p className="mt-1 text-slate-500 text-[11px]">
                  {cert.issuer}
                  {cert.period ? ` · ${cert.period}` : ""}
                </p>
                {cert.credentialId && (
                  <p className="mt-0.5 text-slate-600 text-[10px] tracking-wider">
                    credential id: {cert.credentialId}
                  </p>
                )}
              </div>

              <span className="shrink-0 flex items-center gap-1 text-[9px] uppercase tracking-[0.18em] text-slate-600 group-hover:text-indigo-400 transition-colors">
                view <ExternalLink className="w-3 h-3" />
              </span>
            </motion.a>
          ))}
        </div>

        {/* Same button as "View All Projects on GitHub" so the two
            section-ending links read as one pattern */}
        <motion.div variants={itemVariants} className="mt-12 text-center">
          <a
            href={`${LINKEDIN_PROFILE}/details/certifications/`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 border border-indigo-500 text-indigo-400 hover:bg-indigo-500 hover:text-slate-950 text-xs font-bold uppercase tracking-widest transition-colors"
          >
            View All Certifications on LinkedIn
          </a>
        </motion.div>
      </motion.div>
    </section>
  );
};

export default Certifications;
