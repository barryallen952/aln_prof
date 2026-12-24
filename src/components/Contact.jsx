import { useState, useEffect, useRef } from "react";
import emailjs from "@emailjs/browser";
import { Send, Loader2 } from "lucide-react";
import { socials } from "../constants/index.js";

const LINKEDIN_URL =
  socials.find((s) => s.name === "LinkedIn")?.href ??
  "https://www.linkedin.com/in/rabin-poudel";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SEND_COOLDOWN_MS = 30_000;

// Starter text for the message field. Deliberately unfinished — the [ ] slots
// are there to be filled in, so a template reads as a scaffold, not a form letter.
const MESSAGE_TEMPLATES = [
  {
    id: "hiring",
    label: "Hiring",
    body: "Hi Rabin — we're hiring for an ML/NLP role at [ ] and your work looks like a strong fit.\n\nWould you be open to a short call this week?",
  },
  {
    id: "collab",
    label: "Collab",
    body: "Hi Rabin — I'm working on [ ] and think there's a good overlap with what you're building.\n\nWhat I have in mind:",
  },
  {
    id: "freelance",
    label: "Freelance",
    body: "Hi Rabin — I'd like to scope a short freelance engagement around [ ].\n\nTimeline: [ ]\nBudget range: [ ]",
  },
  {
    id: "question",
    label: "Question",
    body: "Hi Rabin — I was reading about [ ] in your work and had a question:",
  },
];

const isTemplateText = (text) => MESSAGE_TEMPLATES.some((t) => t.body === text);

// The label and the chips share one cycle, each offset by exactly one slot, so
// the shine travels left to right and only one is ever lit. The keyframes keep
// their bright phase inside a single slot, which is what stops them overlapping.
// Shown once per visitor, then remembered. Storage can throw (private mode,
// blocked site data), so every access is guarded and the hint simply reappears
// next visit if it cannot be recorded.
const HINT_KEY = "rp:contact-template-hint";

const GLOW_SLOTS = MESSAGE_TEMPLATES.length + 1;
const GLOW_CYCLE_SECONDS = 9;
const GLOW_TIMINGS = Array.from({ length: GLOW_SLOTS }, (_, i) => ({
  animationDuration: `${GLOW_CYCLE_SECONDS}s`,
  animationDelay: `${((i * GLOW_CYCLE_SECONDS) / GLOW_SLOTS).toFixed(2)}s`,
}));

const MESSAGE_PHRASES = [
  "Let's build chatbot for business.",
  "Build amazing models together.","Click above given options to start with message template.",
  "Let's build nlp systems.",
  "Let's find business insight in the data.",
  "Let's collaborate.",
];

const Contact = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });
  const [honeypot, setHoneypot] = useState("");
  const [lastSentAt, setLastSentAt] = useState(0);
  const [status, setStatus] = useState({ kind: "", text: "" });
  const [isLoading, setIsLoading] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  const [activeTemplate, setActiveTemplate] = useState(null);
  const [hint, setHint] = useState("idle"); // idle -> showing -> gone
  const messageRef = useRef(null);
  const statusTimers = useRef([]);
  const hintTimer = useRef(null);

  // Sent -> thanks runs on a timer; clear it if the visitor navigates away
  // mid-sequence so it cannot set state on an unmounted component.
  useEffect(() => () => statusTimers.current.forEach(clearTimeout), []);

  useEffect(() => {
    let seen = false;
    try {
      seen = localStorage.getItem(HINT_KEY) === "1";
    } catch {
      seen = false;
    }
    if (seen) return undefined;
    const show = setTimeout(() => setHint("showing"), 1400);
    const hide = setTimeout(() => dismissHint(), 9000);
    return () => {
      clearTimeout(show);
      clearTimeout(hide);
      clearTimeout(hintTimer.current);
    };
  }, []);

  // Two steps: fade to transparent, then unmount once the transition is done.
  // Dropping straight to "gone" would pop the hint out instead of fading it.
  const dismissHint = () => {
    setHint((prev) => (prev === "showing" || prev === "idle" ? "hiding" : prev));
    try {
      localStorage.setItem(HINT_KEY, "1");
    } catch {
      /* storage unavailable; the hint just shows again next visit */
    }
    clearTimeout(hintTimer.current);
    hintTimer.current = setTimeout(() => setHint("gone"), 700);
  };

  const applyTemplate = (t) => {
    dismissHint();
    const current = formData.message;
    let next;
    let nextActive;

    if (activeTemplate === t.id && current === t.body) {
      next = "";                                   // clicking the live chip clears it
      nextActive = null;
    } else if (!current.trim() || isTemplateText(current)) {
      next = t.body;                               // empty or an untouched template: safe to swap
      nextActive = t.id;
    } else {
      next = `${current.trimEnd()}\n\n${t.body}`;  // never discard something they typed
      nextActive = null;
    }

    setFormData((prev) => ({ ...prev, message: next }));
    setActiveTemplate(nextActive);
    requestAnimationFrame(() => {
      const el = messageRef.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(el.value.length, el.value.length);
    });
  };

  // Typewriter placeholder for the message field (imperative, no form re-render).
  useEffect(() => {
    const el = messageRef.current;
    if (!el) return;
    let i = 0;
    let char = 0;
    let deleting = false;
    let timer;
    const tick = () => {
      const word = MESSAGE_PHRASES[i];
      char += deleting ? -1 : 1;
      el.placeholder = word.slice(0, char) + "▌";
      if (!deleting && char === word.length) {
        deleting = true;
        timer = setTimeout(tick, 1800);
      } else if (deleting && char === 0) {
        deleting = false;
        i = (i + 1) % MESSAGE_PHRASES.length;
        timer = setTimeout(tick, 400);
      } else {
        timer = setTimeout(tick, deleting ? 30 : 60);
      }
    };
    tick();
    return () => clearTimeout(timer);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const name = formData.name.trim();
    const email = formData.email.trim();
    const phone = formData.phone.trim();
    const message = formData.message.trim();

    if (!name || !message) {
      setStatus({ kind: "invalid", text: "Name and message are required." });
      return;
    }
    if (email && !EMAIL_RE.test(email)) {
      setStatus({ kind: "invalid", text: "That email address doesn't look right." });
      return;
    }
    if (Date.now() - lastSentAt < SEND_COOLDOWN_MS) {
      setStatus({ kind: "invalid", text: "Just a moment before sending again." });
      return;
    }
    // Honeypot tripped: pretend success, send nothing.
    if (honeypot) {
      setStatus({ kind: "sent", text: "Email sent to Rabin." });
      setFormData({ name: "", email: "", phone: "", message: "" });
      return;
    }

    const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
    const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
    const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

    if (!serviceId || !templateId || !publicKey) {
      setStatus({ kind: "failed", text: "Couldn't send." });
      console.error("EmailJS env vars missing at build time.");
      return;
    }

    setIsLoading(true);
    statusTimers.current.forEach(clearTimeout);
    statusTimers.current = [];
    setStatus({ kind: "sending", text: "Sending..." });

    try {
      await emailjs.send(
        serviceId,
        templateId,
        {
          name,
          email,
          phone,
          message,
          time: new Date().toLocaleString("en-US", {
            dateStyle: "medium",
            timeStyle: "short",
          }),
        },
        publicKey,
      );
      setStatus({ kind: "sent", text: "Email sent to Rabin." });
      setFormData({ name: "", email: "", phone: "", message: "" });
      setActiveTemplate(null);
      setLastSentAt(Date.now());
      statusTimers.current = [
        setTimeout(
          () =>
            setStatus({
              kind: "thanks",
              text: "Thanks for reaching out — I'll reply within 24 hours.",
            }),
          1800,
        ),
        setTimeout(() => setStatus({ kind: "", text: "" }), 8000),
      ];
    } catch (error) {
      setStatus({ kind: "failed", text: "Something went wrong while sending." });
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };
  const field =
    "w-full bg-transparent border-b border-slate-700 text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-indigo-400 pl-6 py-2 transition-colors text-sm";

  return (
    <section
      className="pt-20 px-4 sm:px-6 pb-16 sm:pb-32 font-mono relative overflow-hidden"
      id="contact"
    >
      <div className="absolute top-1/2 inset-x-0 -translate-y-1/2 h-[28rem] bg-indigo-500/[0.07] blur-[130px] pointer-events-none -z-10" />

      <div className="container mx-auto max-w-6xl">
        <div className="text-center mb-12 relative z-10">
          <h2 className="font-display text-4xl md:text-5xl font-semibold text-slate-100 tracking-tight mb-3">
            Say hello
            <span className="text-indigo-500">.</span>
          </h2>
          <p className="text-slate-400 text-sm max-w-lg mx-auto leading-relaxed">
            Great things start with a simple message. Let's build together.
          </p>
          <span className="inline-flex items-center gap-2 px-3 py-1 mt-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/10 text-indigo-300 text-[11px] tracking-[0.18em] uppercase">
            <span className="w-1.5  h-1.5 rounded-full bg-indigo-400 animate-pulse" />
            You can expect to hear from me within 24 hours
          </span>
        </div>

        <div className="relative z-10 grid lg:grid-cols-[1fr_280px] gap-8 items-start">
          {/* Form */}
          <div className="bg-slate-950/80 backdrop-blur-xl border border-slate-800 p-5 sm:p-7 relative">
            {/* static corner marks — no glow, no hover, no focus response */}
            <div className="pointer-events-none absolute -top-px -left-px w-6 h-6 border-t-2 border-l-2 border-indigo-500/50" />
            <div className="pointer-events-none absolute -bottom-px -right-px w-6 h-6 border-b-2 border-r-2 border-indigo-500/50" />

            <div className="absolute top-0 left-0 w-full h-1 flex">
              <div className="w-1/3 h-full bg-indigo-500/80" />
              <div className="w-2/3 h-full bg-slate-800/80" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-6 mt-1">
              {/* Honeypot — hidden from humans, bots fill it */}
              <div className="absolute -left-[9999px] top-auto" aria-hidden="true">
                <label htmlFor="website">Website</label>
                <input
                  type="text"
                  id="website"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="c-name" className="block text-[10px] uppercase tracking-widest text-indigo-400/80 mb-2 font-semibold">
                  Name
                  <span className="text-red-500 align-super text-[8px] ml-0.5">*</span>
                </label>
                <div className="relative flex items-center">
                  <span className={`absolute left-0 transition-colors ${focusedField === "name" ? "text-indigo-400" : "text-slate-500"}`}>
                    ~{">"}
                  </span>
                  <input
                    id="c-name"
                    type="text"
                    maxLength={100}
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    onFocus={() => setFocusedField("name")}
                    onBlur={() => setFocusedField(null)}
                    className={field}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="c-email" className="block text-[10px] uppercase tracking-widest text-indigo-400/80 mb-2 font-semibold">
                  Email <span className="text-slate-600 normal-case tracking-normal">(optional)</span>
                </label>
                <div className="relative flex items-center">
                  <span className={`absolute left-0 transition-colors ${focusedField === "email" ? "text-indigo-400" : "text-slate-500"}`}>
                    ~{">"}
                  </span>
                  <input
                    id="c-email"
                    type="email"
                    maxLength={120}
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    onFocus={() => setFocusedField("email")}
                    onBlur={() => setFocusedField(null)}
                    className={field}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="c-phone" className="block text-[10px] uppercase tracking-widest text-indigo-400/80 mb-2 font-semibold">
                  Phone <span className="text-slate-600 normal-case tracking-normal">(optional)</span>
                </label>
                <div className="relative flex items-center">
                  <span className={`absolute left-0 transition-colors ${focusedField === "phone" ? "text-indigo-400" : "text-slate-500"}`}>
                    ~{">"}
                  </span>
                  <input
                    id="c-phone"
                    type="tel"
                    maxLength={30}
                    autoComplete="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    onFocus={() => setFocusedField("phone")}
                    onBlur={() => setFocusedField(null)}
                    className={field}
                  />
                </div>
              </div>

              <div>
                <div className="relative mb-2 flex flex-wrap items-center justify-between gap-y-2">
                  {/* Floated above the row rather than inserted into it, so it
                      cannot shift the form when it fades away. */}
                  {hint !== "gone" && (
                    <span
                      className={`pointer-events-none absolute right-0 bottom-full mb-1.5 whitespace-nowrap text-[9px] uppercase tracking-[0.14em] text-indigo-300/80 transition-opacity duration-700 ${
                        hint === "showing" ? "opacity-100" : "opacity-0"
                      }`}
                    >
                      Click one to start a message ↓
                    </span>
                  )}

                  <label htmlFor="c-message" className="text-[10px] uppercase tracking-widest text-indigo-400/80 font-semibold">
                    Message
                    <span className="text-red-500 align-super text-[8px] ml-0.5">*</span>
                  </label>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      style={GLOW_TIMINGS[0]}
                      className="animate-text-glow italic text-[9px] uppercase tracking-[0.15em] text-indigo-300/90 mr-0.5"
                    >
                      Start with
                    </span>
                    {MESSAGE_TEMPLATES.map((t, i) => {
                      const on = activeTemplate === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          aria-pressed={on}
                          onClick={() => applyTemplate(t)}
                          style={on ? undefined : GLOW_TIMINGS[i + 1]}
                          className={`group/chip relative border px-2 py-1 text-[9px] uppercase tracking-[0.12em] transition-colors ${
                            on
                              ? "border-indigo-400/70 bg-indigo-500/20 text-indigo-200"
                              : "animate-border-glow border-slate-800 text-slate-300 hover:text-indigo-200"
                          }`}
                        >
                          {/* Anchored to the chip's right edge, not centred:
                              these sit at the right of the panel, so a centred
                              tooltip would hang off the edge. Pointer-only. */}
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute bottom-full right-0 z-20 mb-2 hidden translate-y-1 whitespace-nowrap rounded-sm border border-indigo-500/40 bg-slate-950/95 px-2 py-1 text-[9px] font-normal normal-case tracking-normal text-indigo-200 opacity-0 shadow-[0_6px_20px_rgba(2,6,23,0.85)] backdrop-blur-sm transition-all duration-200 ease-out sm:block group-hover/chip:translate-y-0 group-hover/chip:opacity-100"
                          >
                            Click to get a message template
                          </span>

                          {/* the glow rides the text; an active chip is already
                              bright, so it opts out and stays steady */}
                          <span
                            style={on ? undefined : GLOW_TIMINGS[i + 1]}
                            className={on ? undefined : "animate-text-glow"}
                          >
                            {t.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="relative flex">
                  <span className={`absolute left-0 top-3 transition-colors ${focusedField === "message" ? "text-indigo-400" : "text-slate-500"}`}>
                    ~{">"}
                  </span>
                  <textarea
                    id="c-message"
                    ref={messageRef}
                    maxLength={2000}
                    required
                    value={formData.message}
                    onChange={(e) => {
                      const value = e.target.value;
                      setFormData({ ...formData, message: value });
                      setActiveTemplate((prev) =>
                        prev &&
                        MESSAGE_TEMPLATES.find((t) => t.id === prev)?.body === value
                          ? prev
                          : null,
                      );
                    }}
                    onFocus={() => setFocusedField("message")}
                    onBlur={() => setFocusedField(null)}
                    className={`${field} py-3 min-h-[110px] resize-none custom-scrollbar`}
                  />
                </div>
              </div>

              <div className="pt-5 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-800/80">
                <button
                  type="submit"
                  disabled={isLoading}
                  aria-busy={isLoading}
                  className="group relative w-full sm:w-auto inline-flex items-center justify-center gap-3 overflow-hidden bg-indigo-600/10 hover:bg-indigo-600/40 active:bg-indigo-500/55 text-indigo-400 hover:text-indigo-200 border border-indigo-500/50 hover:border-indigo-400 active:border-indigo-300 px-7 py-2.5 text-[11px] uppercase tracking-[0.2em] font-bold transition-all duration-200 active:scale-[0.97] active:shadow-[inset_0_0_0_1px_rgba(165,180,252,0.55),inset_0_0_14px_rgba(99,102,241,0.45)] disabled:cursor-wait disabled:hover:bg-indigo-600/10 disabled:hover:text-indigo-400 disabled:active:scale-100"
                >
                  {/* scanline: parked off the left edge, swept across on hover */}
                  {!isLoading && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full bg-gradient-to-r from-transparent via-indigo-300/25 to-transparent transition-transform duration-1000 ease-in-out motion-reduce:hidden"
                    />
                  )}

                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Sending...</span>
                      {/* Indeterminate bar: the send has no progress events, so
                          this reports "working", not "how far" */}
                      <span
                        aria-hidden="true"
                        className="animate-send-progress pointer-events-none absolute bottom-0 left-0 h-0.5 w-1/3 bg-indigo-400"
                      />
                    </>
                  ) : (
                    <>
                      <span>SEND</span>
                      <Send className="w-4 h-4 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                    </>
                  )}
                </button>

                <div
                  className="text-[11px] min-h-4 text-center sm:text-right"
                  role="status"
                  aria-live="polite"
                >
                  {status.kind === "failed" ? (
                    // A failed send is the one outcome the visitor cannot fix
                    // by correcting the form, so it hands them another route.
                    <span className="text-red-400">
                      {status.text} Message me on{" "}
                      <a
                        href={LINKEDIN_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-bold underline underline-offset-2 decoration-red-400/50 hover:text-red-300 hover:decoration-red-300"
                      >
                        LinkedIn
                      </a>{" "}
                      instead.
                    </span>
                  ) : (
                    status.text && (
                      <span
                        className={
                          status.kind === "sent" || status.kind === "thanks"
                            ? "text-emerald-400 font-bold"
                            : status.kind === "invalid"
                              ? "text-red-400 font-bold"
                              : "text-indigo-400"
                        }
                      >
                        {status.text}
                      </span>
                    )
                  )}
                </div>
              </div>
            </form>
          </div>

          {/* Socials */}
          <div className="flex flex-col">
            <h3 className="text-indigo-400 text-xs font-bold uppercase tracking-[0.2em] mb-4 border-b border-slate-800 pb-2">
              Socials
            </h3>
            <div className="flex flex-col gap-3">
              {socials.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between p-2.5 border border-slate-800 hover:border-indigo-500/50 bg-slate-900/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <social.icon className="text-indigo-500 text-lg group-hover:scale-110 transition-transform" />
                    <span className="text-[10px] text-slate-400 group-hover:text-indigo-300 uppercase tracking-widest transition-colors">
                      {social.name}
                    </span>
                  </div>
                  <span className="text-[9px] text-slate-600 group-hover:text-indigo-500 transition-colors">
                    {"->"} {social.action}
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
