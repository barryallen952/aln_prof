import React, { useState, useEffect, useLayoutEffect, useRef } from "react";
import {
  Home,
  User,
  Cpu,
  GitBranch,
  TerminalSquare,
  BookOpen,
  Trophy,
  BadgeCheck,
  Mail,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const navItems = [
  { name: "Home", to: "hero", icon: Home },
  { name: "About", to: "about", icon: User },
  { name: "Skills", to: "technologies", icon: Cpu },
  { name: "Awards", to: "awards", icon: Trophy },
  { name: "Projects", to: "projects", icon: GitBranch },
  { name: "Journey", to: "resume", icon: TerminalSquare },
  { name: "Certificates", to: "certifications", icon: BadgeCheck },
  { name: "Writing", to: "writing", icon: BookOpen },
  { name: "Contact", to: "contact", icon: Mail },
];

// The collapsed rail is a window five icons tall. Past the fifth section the
// window steps down a whole item at a time, so an icon never lands half out.
const VISIBLE = 5;

const SideNav = () => {
  const [activeSection, setActiveSection] = useState("hero");
  const [isHovered, setIsHovered] = useState(false);
  const [metrics, setMetrics] = useState({ stride: 36, item: 32 });
  const listRef = useRef(null);
  const mobileRailRef = useRef(null);
  const navigate = useNavigate();

  // Measure the real item pitch instead of hard-coding it: a hard-coded stride
  // drifts by a few pixels per step and shows the top of the next icon.
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list || list.children.length < 2) return;
    const [first, second] = list.children;
    const stride = second.offsetTop - first.offsetTop;
    if (stride > 0) setMetrics({ stride, item: first.offsetHeight });
  }, []);

  useEffect(() => {
    let frame = 0;
    const handleScroll = () => {
      if (frame) return; // one read per painted frame, not one per scroll event
      frame = requestAnimationFrame(() => {
        frame = 0;
        const scrollPosition = window.scrollY + window.innerHeight / 3;
        for (let i = navItems.length - 1; i >= 0; i--) {
          const section = document.getElementById(navItems[i].to);
          if (section && section.offsetTop <= scrollPosition) {
            setActiveSection(navItems[i].to);
            break;
          }
        }
      });
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  // Nine 36px icons overflow a 320px phone, so the mobile bar scrolls. Keep
  // the active one centred, mirroring what the desktop rail does vertically.
  useEffect(() => {
    const rail = mobileRailRef.current;
    if (!rail) return;
    const active = rail.querySelector('[data-active="true"]');
    if (!active) return;
    const target =
      active.offsetLeft - (rail.clientWidth - active.offsetWidth) / 2;
    rail.scrollTo({ left: Math.max(0, target), behavior: "smooth" });
  }, [activeSection]);

  const scrollTo = (id) => {
    if (id === "/blogs") {
      navigate("/blogs");
    } else {
      const element = document.getElementById(id);
      if (element) element.scrollIntoView({ behavior: "smooth" });
    }
  };

  const activeIndex = navItems.findIndex((i) => i.to === activeSection);
  const maxOffset = Math.max(0, navItems.length - VISIBLE);
  const offset = isHovered
    ? 0
    : Math.min(
        maxOffset,
        Math.max(0, (activeIndex === -1 ? 0 : activeIndex) - (VISIBLE - 1)),
      );

  const renderNavButton = (item) => {
    const isActive = activeSection === item.to;
    const Icon = item.icon;
    return (
      <button
        key={item.to}
        onClick={() => scrollTo(item.to)}
        // Active state is drawn entirely with inset shadows, never a border: a
        // border adds 2px to the box and throws the glow and icon off-centre.
        className={`group flex items-center rounded-xl cursor-pointer w-full outline-none overflow-hidden transition-colors duration-300 ${
          isActive
            ? "bg-indigo-500/20 text-indigo-400 shadow-[inset_0_0_0_1px_rgba(99,102,241,0.3),inset_0_0_10px_rgba(99,102,241,0.2)]"
            : "text-slate-500 hover:bg-slate-800/80 hover:text-slate-300"
        }`}
        aria-label={`Scroll to ${item.name}`}
      >
        {/* Icon zone — exactly as wide as the collapsed rail's inner width */}
        <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center">
          <Icon
            className={`w-4 h-4 transition-transform duration-300 ${isActive ? "scale-110" : "group-hover:scale-110"}`}
          />
        </div>

        {/* Label — slides in on hover */}
        <div
          className={`pr-3 overflow-hidden whitespace-nowrap transition-all duration-500 ${isHovered ? "max-w-[120px] opacity-100" : "max-w-0 opacity-0"}`}
        >
          <span className="text-[10px] uppercase tracking-[0.2em] font-bold">
            {item.name}
          </span>
        </div>
      </button>
    );
  };

  const windowHeight =
    (isHovered ? navItems.length - 1 : VISIBLE - 1) * metrics.stride +
    metrics.item;

  return (
    <>
      {/* Mobile bottom nav — icons only */}
      <nav className="fixed bottom-3 inset-x-3 z-[100] md:hidden font-mono flex justify-center">
        <div
          ref={mobileRailRef}
          className="flex items-center gap-1 px-2 py-1.5 max-w-full overflow-x-auto hide-scrollbar bg-slate-950/85 backdrop-blur-xl border border-slate-800 rounded-2xl shadow-[0_0_25px_rgba(0,0,0,0.8)]"
        >
          {navItems.map((item) => {
            const isActive = activeSection === item.to;
            const Icon = item.icon;
            return (
              <button
                key={item.to}
                onClick={() => scrollTo(item.to)}
                aria-label={`Scroll to ${item.name}`}
                data-active={isActive}
                className={`flex shrink-0 items-center justify-center w-9 h-9 rounded-xl transition-colors duration-300 ${
                  isActive
                    ? "bg-indigo-500/20 text-indigo-400 shadow-[inset_0_0_0_1px_rgba(99,102,241,0.3)]"
                    : "text-slate-500"
                }`}
              >
                <Icon className="w-4 h-4" />
              </button>
            );
          })}
        </div>
      </nav>

      {/* Desktop left rail */}
      <div
        className="fixed left-6 top-1/2 -translate-y-1/2 z-[100] hidden md:flex flex-col font-mono"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div
          className={`bg-slate-950/80 backdrop-blur-xl border border-slate-800 shadow-[0_0_25px_rgba(0,0,0,0.8)] transition-[width] duration-500 ease-out overflow-hidden relative group/container rounded-2xl ${
            isHovered ? "w-48" : "w-12"
          }`}
        >
          {/* Subtle glowing edge */}
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-indigo-500/30 to-transparent opacity-0 group-hover/container:opacity-100 transition-opacity" />

          {/* 7px, not 8: the container's 1px border already eats into the
              48px rail, and the icon zone below must land on exactly 32px */}
          <div className="py-3 px-[7px]">
            <div
              className="overflow-hidden transition-[height] duration-300 ease-out"
              style={{ height: windowHeight }}
            >
              <div
                ref={listRef}
                className="flex flex-col gap-1 transition-transform duration-300 ease-out will-change-transform"
                style={{ transform: `translate3d(0, -${offset * metrics.stride}px, 0)` }}
              >
                {navItems.map((item) => renderNavButton(item))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default SideNav;
