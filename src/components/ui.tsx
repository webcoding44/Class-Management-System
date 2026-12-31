"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { getTheme } from "@/lib/themes";

gsap.registerPlugin(useGSAP);

/* ------------------------------------------------------------------ */
/* Glossy layered class icon                                            */
/* ------------------------------------------------------------------ */
export function ClassIcon({
  theme,
  size = 40,
  className = "",
}: {
  theme: string;
  size?: number;
  className?: string;
}) {
  const t = getTheme(theme);
  const id = useId().replace(/:/g, "");
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={className}
      aria-hidden
    >
      <defs>
        <linearGradient id={`a${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={t.from} />
          <stop offset="1" stopColor={t.to} />
        </linearGradient>
        <linearGradient id={`b${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={t.to} />
          <stop offset="1" stopColor={t.dark} />
        </linearGradient>
        <linearGradient id={`c${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".7" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="100" height="100" rx="24" fill={t.tint} />
      <rect
        width="100"
        height="100"
        rx="24"
        fill={`url(#c${id})`}
        opacity=".55"
      />
      <path
        d="M14 28Q14 16 26 16H46Q54 16 56 24Q58 30 66 30H74Q86 30 86 42V74Q86 86 74 86H26Q14 86 14 74Z"
        fill={`url(#a${id})`}
      />
      <path
        d="M14 62C32 46 56 80 86 56V74Q86 86 74 86H26Q14 86 14 74Z"
        fill={`url(#b${id})`}
        opacity=".92"
      />
      <path
        d="M14 62C32 46 56 80 86 56"
        stroke="#fff"
        strokeOpacity=".6"
        strokeWidth="2"
        fill="none"
      />
      <path
        d="M22 23H44"
        stroke="#fff"
        strokeOpacity=".55"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Avatars                                                              */
/* ------------------------------------------------------------------ */
const LETTERS = ["J", "G", "T", "M", "S", "A", "R", "L"];
const PALETTE = [
  { bg: "#dcf5ea", fg: "#0f8f66", ring: "#3ec595" },
  { bg: "#dcf5ea", fg: "#0f8f66", ring: "#3ec595" },
  { bg: "#d8f2f4", fg: "#0b7d8a", ring: "#33b6c5" },
  { bg: "#fdecd2", fg: "#c26a0a", ring: "#f3b35e" },
  { bg: "#e6e9ee", fg: "#5b6573", ring: "#aab2bf" },
  { bg: "#e8e1fb", fg: "#6a45d1", ring: "#a58ef0" },
  { bg: "#fde0e6", fg: "#c0345a", ring: "#f08aa4" },
  { bg: "#e0ecfd", fg: "#2f62c9", ring: "#7ea6ee" },
];

export function Avatars({
  seed,
  total,
  show = 2,
  size = 18,
}: {
  seed: number;
  total: number;
  show?: number;
  size?: number;
}) {
  const shown = Math.min(show, total);
  const rest = Math.max(0, total - shown);
  const font = Math.round(size * 0.48);
  return (
    <div className="avatars flex items-center">
      {Array.from({ length: shown }).map((_, i) => {
        const k = (seed + i) % LETTERS.length;
        const p = PALETTE[k];
        return (
          <span
            key={i}
            className="avatar-chip ml-[-5px] flex shrink-0 items-center justify-center rounded-full font-semibold transition-[margin,transform] duration-300 first:ml-0 group-hover/card:ml-[-1px] group-hover/card:first:ml-0 hover:-translate-y-0.5 hover:scale-110"
            style={{
              width: size,
              height: size,
              fontSize: font,
              background: p.bg,
              color: p.fg,
              boxShadow: `0 0 0 1.5px ${p.ring}, 0 0 0 3px rgba(255,255,255,.9)`,
            }}
          >
            {LETTERS[k]}
          </span>
        );
      })}
      {rest > 0 && (
        <span
          className="avatar-chip ml-[2px] flex shrink-0 items-center justify-center rounded-full bg-[#c5ecf6] px-1.5 font-semibold text-[#0d6a86] transition-transform duration-300 hover:scale-110"
          style={{ height: size, fontSize: font, minWidth: size + 6 }}
        >
          +{rest}
        </span>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Progress bar                                                         */
/* ------------------------------------------------------------------ */
export function ProgressBar({
  done,
  mid,
  todo,
  nodes = false,
}: {
  done: number;
  mid: number;
  todo: number;
  nodes?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const sum = Math.max(1, done + mid + todo);
  const w = [done, mid, todo].map((v) => (v / sum) * 100);
  const colors = ["#2fbf8a", "#f7cd73", "#cbd1d9"];

  useGSAP(
    () => {
      gsap.from(".seg", {
        scaleX: 0,
        transformOrigin: "left center",
        duration: 0.9,
        ease: "power3.out",
        stagger: 0.12,
        delay: 0.7,
      });
      if (nodes) {
        gsap.from(".seg-node", {
          scale: 0,
          duration: 0.5,
          ease: "back.out(2.4)",
          stagger: 0.12,
          delay: 1.1,
        });
      }
    },
    { scope: ref },
  );

  let acc = 0;
  return (
    <div ref={ref} className="relative flex w-full items-center gap-[3px]">
      {w.map((width, i) => {
        acc += width;
        return (
          <div
            key={i}
            className="relative"
            style={{ width: `${width}%` }}
            title={["Completed", "In progress", "Remaining"][i]}
          >
            <div
              className="seg h-[4px] rounded-full"
              style={{ background: colors[i] }}
            />
            {nodes && (
              <span
                className="seg-node absolute top-1/2 left-1/2 flex h-[15px] w-[15px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[7px] font-bold shadow-[0_0_0_1.5px_var(--c)]"
                style={
                  {
                    "--c": colors[i],
                    color: i === 2 ? "#6b7480" : "#17323d",
                  } as React.CSSProperties
                }
              >
                {[done, mid, todo][i]}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Status dot                                                           */
/* ------------------------------------------------------------------ */
export function StatusDot({
  active,
  onClick,
}: {
  active: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClick?.();
      }}
      title={active ? "Active – click to deactivate" : "Inactive – click to activate"}
      className="group/dot relative flex h-[18px] w-[18px] items-center justify-center rounded-full outline-none transition-transform duration-300 hover:scale-125 focus-visible:ring-2 focus-visible:ring-cyan-400"
      aria-label={active ? "Active" : "Inactive"}
    >
      <span
        className="absolute inset-0 rounded-full opacity-25 transition-opacity group-hover/dot:opacity-50"
        style={{ background: active ? "#22b573" : "#ef4444" }}
      />
      <span
        className="relative h-[9px] w-[9px] rounded-full transition-colors duration-300"
        style={{
          background: active ? "#22b573" : "#ef4444",
          boxShadow: `0 0 0 2px #fff, 0 0 8px ${active ? "#22b57388" : "#ef444488"}`,
        }}
      />
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Count up                                                             */
/* ------------------------------------------------------------------ */
export function CountUp({
  value,
  delay = 0.6,
  suffix = "",
}: {
  value: number;
  delay?: number;
  suffix?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const last = useRef(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obj = { v: last.current };
    const tween = gsap.to(obj, {
      v: value,
      duration: 1.2,
      delay: last.current === 0 ? delay : 0,
      ease: "power2.out",
      onUpdate: () => {
        el.textContent = Math.round(obj.v).toLocaleString() + suffix;
      },
      onComplete: () => {
        last.current = value;
      },
    });
    return () => {
      tween.kill();
      last.current = obj.v;
    };
  }, [value, delay, suffix]);
  return (
    <span ref={ref} className="tabular-nums">
      {0 + suffix}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Popover panel (outside click, Esc, GSAP in/out)                      */
/* ------------------------------------------------------------------ */
export function PopoverPanel({
  open,
  onClose,
  className = "",
  origin = "top right",
  children,
}: {
  open: boolean;
  onClose: () => void;
  className?: string;
  origin?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const el = ref.current;
    if (!el) return;
    gsap.fromTo(
      el,
      { opacity: 0, y: -10, scale: 0.94, transformOrigin: origin },
      { opacity: 1, y: 0, scale: 1, duration: 0.35, ease: "back.out(1.8)" },
    );
    gsap.from(el.querySelectorAll("[data-pop-item]"), {
      opacity: 0,
      x: -8,
      duration: 0.3,
      stagger: 0.04,
      delay: 0.08,
      ease: "power2.out",
    });
    const onDown = (e: MouseEvent) => {
      const host = el.parentElement;
      if (host && !host.contains(e.target as Node)) onClose();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose, origin]);

  if (!open) return null;
  return (
    <div
      ref={ref}
      className={`absolute z-50 rounded-2xl border border-white/80 bg-white/90 p-1.5 shadow-[0_20px_50px_-12px_rgba(13,70,90,0.35)] backdrop-blur-xl ${className}`}
    >
      {children}
    </div>
  );
}
