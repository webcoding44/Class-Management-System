"use client";

import { useMemo, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Activity, BookOpen, CircleCheck, Users } from "lucide-react";
import type { ClassItem } from "@/lib/types";
import { ClassIcon, CountUp } from "./ui";
import { NAV, type ViewKey } from "./Sidebar";

/* ----------------------- Mount animation wrapper ------------------------- */
export function ViewWrap({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      gsap.from(".stagger-in", {
        y: 34,
        opacity: 0,
        scale: 0.96,
        duration: 0.8,
        ease: "power3.out",
        stagger: 0.055,
        delay,
      });
    },
    { scope: ref },
  );
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/* ------------------------------- Overview -------------------------------- */
const WEEK = [32, 48, 41, 67, 58, 84, 76];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function smooth(points: [number, number][]) {
  let d = `M${points[0][0]},${points[0][1]}`;
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1];
    const [x1, y1] = points[i];
    const cx = (x0 + x1) / 2;
    d += ` C${cx},${y0} ${cx},${y1} ${x1},${y1}`;
  }
  return d;
}

export function OverviewView({ classes }: { classes: ClassItem[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const stats = useMemo(() => {
    const active = classes.filter((c) => c.status === "active").length;
    return {
      total: classes.length,
      active,
      trainees: classes.reduce((s, c) => s + c.trainees, 0),
      materials: classes.reduce((s, c) => s + c.materials, 0),
    };
  }, [classes]);

  const top = [...classes].sort((a, b) => b.trainees - a.trainees).slice(0, 5);
  const maxT = Math.max(1, ...top.map((c) => c.trainees));

  const pts: [number, number][] = WEEK.map((v, i) => [
    20 + i * (360 / 6),
    130 - v * 1.3,
  ]);
  const line = smooth(pts);
  const area = `${line} L${pts[6][0]},140 L${pts[0][0]},140 Z`;

  useGSAP(
    () => {
      const path = ref.current?.querySelector<SVGPathElement>(".chart-line");
      if (path) {
        const len = path.getTotalLength();
        gsap.fromTo(
          path,
          { strokeDasharray: len, strokeDashoffset: len },
          { strokeDashoffset: 0, duration: 1.8, ease: "power2.inOut", delay: 0.5 },
        );
      }
      gsap.from(".chart-area", { opacity: 0, duration: 1.2, delay: 1.2 });
      gsap.from(".chart-dot", {
        scale: 0,
        transformOrigin: "center",
        duration: 0.5,
        ease: "back.out(3)",
        stagger: 0.12,
        delay: 0.9,
      });
      gsap.from(".top-bar", {
        scaleX: 0,
        transformOrigin: "left",
        duration: 1,
        ease: "power3.out",
        stagger: 0.1,
        delay: 0.7,
      });
    },
    { scope: ref },
  );

  const cards = [
    { label: "Total classes", value: stats.total, Icon: BookOpen, c: "#4b6ff0", bg: "#e2e9ff", suffix: "" },
    { label: "Active classes", value: stats.active, Icon: CircleCheck, c: "#14a07a", bg: "#d8f6ec", suffix: "" },
    { label: "Trainees", value: stats.trainees, Icon: Users, c: "#d2389c", bg: "#fbe3f1", suffix: "" },
    { label: "Materials", value: stats.materials, Icon: Activity, c: "#f0713b", bg: "#fde8d8", suffix: "" },
  ];

  return (
    <div ref={ref} className="space-y-4">
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {cards.map(({ label, value, Icon, c, bg, suffix }) => (
          <div
            key={label}
            className="stagger-in group relative overflow-hidden rounded-[22px] border border-white/80 bg-white/65 p-4 backdrop-blur transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[0_26px_50px_-24px_rgba(13,90,120,0.5)]"
          >
            <div
              className="pointer-events-none absolute -top-8 -right-8 h-24 w-24 rounded-full opacity-30 blur-2xl transition-all duration-500 group-hover:scale-150 group-hover:opacity-60"
              style={{ background: c }}
            />
            <span
              className="relative grid h-10 w-10 place-items-center rounded-2xl transition-transform duration-500 ease-[cubic-bezier(.34,1.56,.64,1)] group-hover:-rotate-12 group-hover:scale-110"
              style={{ background: bg, color: c }}
            >
              <Icon size={18} />
            </span>
            <p className="relative mt-3 text-[26px] leading-none font-bold text-slate-900">
              <CountUp value={value} suffix={suffix} />
            </p>
            <p className="relative mt-1 text-[11.5px] text-slate-500">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <div className="stagger-in rounded-[22px] border border-white/80 bg-white/65 p-5 backdrop-blur">
          <div className="mb-2 flex items-center justify-between">
            <div>
              <h3 className="text-[14px] font-bold text-slate-900">
                Weekly learning activity
              </h3>
              <p className="text-[11px] text-slate-400">Lessons completed per day</p>
            </div>
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10.5px] font-semibold text-emerald-700">
              +18% vs last week
            </span>
          </div>
          <svg viewBox="0 0 400 160" className="w-full">
            <defs>
              <linearGradient id="ar" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#27a9d6" stopOpacity=".35" />
                <stop offset="1" stopColor="#27a9d6" stopOpacity="0" />
              </linearGradient>
            </defs>
            {[40, 80, 120].map((y) => (
              <line key={y} x1="10" x2="390" y1={y} y2={y} stroke="#cfdbe6" strokeDasharray="3 5" opacity=".7" />
            ))}
            <path className="chart-area" d={area} fill="url(#ar)" />
            <path
              className="chart-line"
              d={line}
              fill="none"
              stroke="#1796c4"
              strokeWidth="3"
              strokeLinecap="round"
            />
            {pts.map(([x, y], i) => (
              <g key={i} className="group/dot">
                <circle className="chart-dot cursor-pointer" cx={x} cy={y} r="5" fill="#fff" stroke="#1796c4" strokeWidth="2.5">
                  <title>{`${DAYS[i]}: ${WEEK[i]} lessons`}</title>
                </circle>
                <text x={x} y="155" textAnchor="middle" fontSize="9" fill="#94a3b8">
                  {DAYS[i]}
                </text>
              </g>
            ))}
          </svg>
        </div>

        <div className="stagger-in rounded-[22px] border border-white/80 bg-white/65 p-5 backdrop-blur">
          <h3 className="text-[14px] font-bold text-slate-900">Biggest classes</h3>
          <p className="mb-3 text-[11px] text-slate-400">By number of trainees</p>
          <div className="space-y-3">
            {top.map((c) => (
              <div key={c.id} className="group flex items-center gap-3">
                <ClassIcon
                  theme={c.theme}
                  size={28}
                  className="shrink-0 transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex justify-between text-[11.5px]">
                    <span className="truncate font-semibold text-slate-700">{c.title}</span>
                    <span className="text-slate-400">{c.trainees}</span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-200/70">
                    <div
                      className="top-bar h-full rounded-full bg-gradient-to-r from-cyan-400 to-teal-500"
                      style={{ width: `${(c.trainees / maxT) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------ Placeholder ------------------------------ */
const COPY: Partial<Record<ViewKey, string>> = {
  trainees: "Manage trainee profiles, attendance and certificates in one place.",
  discussions: "Class conversations, announcements and Q&A threads will live here.",
  groups: "Organise trainees into cohorts and project teams.",
  library: "A shared library of lessons, slides and learning materials.",
};

export function PlaceholderView({
  view,
  onBack,
}: {
  view: ViewKey;
  onBack: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const item = NAV.find((n) => n.key === view)!;
  const Icon = item.Icon;
  useGSAP(
    () => {
      gsap.to(".ph-float", {
        y: -12,
        duration: 2.2,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
      });
      gsap.to(".ph-ring", {
        scale: 1.6,
        opacity: 0,
        duration: 2.4,
        ease: "power2.out",
        repeat: -1,
        stagger: 0.8,
      });
    },
    { scope: ref },
  );
  return (
    <div
      ref={ref}
      className="flex min-h-[380px] flex-col items-center justify-center text-center"
    >
      <div className="stagger-in ph-float relative mb-6">
        {[0, 1, 2].map((i) => (
          <span key={i} className="ph-ring absolute inset-0 rounded-[28px] border-2 border-cyan-400/60" />
        ))}
        <span className="relative grid h-24 w-24 place-items-center rounded-[28px] bg-[linear-gradient(135deg,#0f5b70,#0b3e4e)] text-white shadow-[0_26px_50px_-14px_rgba(6,60,78,0.7)]">
          <Icon size={38} />
        </span>
      </div>
      <h2 className="stagger-in text-[22px] font-bold text-slate-900">{item.label}</h2>
      <p className="stagger-in mt-1.5 max-w-sm text-[13px] text-slate-500">
        {COPY[view] ?? ""} This section is coming soon.
      </p>
      <button
        type="button"
        onClick={onBack}
        className="stagger-in mt-5 rounded-xl bg-[#0d5468] px-5 py-2.5 text-[12px] font-bold text-white shadow-[0_12px_24px_-10px_rgba(13,84,104,0.9)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#0b6a82]"
      >
        Back to classes
      </button>
    </div>
  );
}
