"use client";

import { useMemo, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Activity, BookOpen, CircleCheck, Users, ArrowUpRight, CalendarDays, CheckCircle2, Clock3, FileText, MessageCircle, MoreHorizontal, Search, Send } from "lucide-react";
import type { ClassItem } from "@/lib/types";
import { ClassIcon, CountUp } from "./ui";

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

/* ------------------------- Sample data sections -------------------------- */
const DEMO = "Demo data";
const panel = "rounded-[22px] border border-white/80 bg-white/65 p-5 backdrop-blur";
const trainees = [
  { name: "Amina Rahimi", email: "amina.rahimi@example.com", course: "JavaScript Essentials", progress: 86, status: "On track", color: "bg-violet-100 text-violet-700", initials: "AR" },
  { name: "Omar Safi", email: "omar.safi@example.com", course: "Database Fundamentals", progress: 72, status: "On track", color: "bg-cyan-100 text-cyan-700", initials: "OS" },
  { name: "Laila Ahmad", email: "laila.ahmad@example.com", course: "Front End Fundamentals", progress: 48, status: "Needs attention", color: "bg-rose-100 text-rose-700", initials: "LA" },
  { name: "Farid Noori", email: "farid.noori@example.com", course: "JavaScript Essentials", progress: 91, status: "On track", color: "bg-amber-100 text-amber-700", initials: "FN" },
  { name: "Zahra Hamidi", email: "zahra.hamidi@example.com", course: "Learning Soft Skills", progress: 64, status: "On track", color: "bg-emerald-100 text-emerald-700", initials: "ZH" },
];
const discussions = [
  { title: "How to structure async error handling?", text: "I’m working through the API exercise and would love to see how others handle retries.", author: "Amina Rahimi", course: "JavaScript Essentials", replies: 8, time: "12 min ago", color: "bg-violet-100 text-violet-700", initials: "AR", tag: "Question" },
  { title: "Week 3 project showcase", text: "Share a link to your project and one thing you learned while building it.", author: "David Wallace", course: "JavaScript Essentials", replies: 14, time: "1 hour ago", color: "bg-cyan-100 text-cyan-700", initials: "DW", tag: "Announcement" },
  { title: "SQL joins practice sheet", text: "Added a few extra practice prompts for anyone who wants a challenge.", author: "Omar Safi", course: "Database Fundamentals", replies: 5, time: "3 hours ago", color: "bg-amber-100 text-amber-700", initials: "OS", tag: "Resource" },
];
const groups = [
  { name: "Cohort Alpha", course: "JavaScript Essentials", members: 24, progress: 76, next: "Code review · Today, 2:00 PM", color: "from-violet-500 to-indigo-500", initials: "CA" },
  { name: "Data Explorers", course: "Database Fundamentals", members: 18, progress: 61, next: "SQL workshop · Tomorrow, 10:30 AM", color: "from-cyan-500 to-teal-500", initials: "DE" },
  { name: "Creative Coders", course: "Front End Fundamentals", members: 20, progress: 84, next: "Project demo · Fri, 1:00 PM", color: "from-rose-400 to-orange-400", initials: "CC" },
];
const resources = [
  { title: "JavaScript closures: a visual guide", type: "Lesson notes", course: "JavaScript Essentials", size: "2.4 MB", date: "Today", Icon: FileText, color: "bg-violet-100 text-violet-700" },
  { title: "Relational database design", type: "Presentation", course: "Database Fundamentals", size: "5.8 MB", date: "Yesterday", Icon: BookOpen, color: "bg-cyan-100 text-cyan-700" },
  { title: "Flexbox and grid reference", type: "Cheat sheet", course: "Front End Fundamentals", size: "1.2 MB", date: "Jun 12", Icon: FileText, color: "bg-amber-100 text-amber-700" },
  { title: "Team communication workshop", type: "Video · 18 min", course: "Learning Soft Skills", size: "108 MB", date: "Jun 10", Icon: CalendarDays, color: "bg-emerald-100 text-emerald-700" },
];

function SectionHeading({ title, subtitle, action }: { title: string; subtitle: string; action: string }) {
  return <div className="mb-4 flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-[15px] font-bold text-slate-900">{title}</h2><p className="mt-0.5 text-[11px] text-slate-400">{subtitle}</p></div><span className="rounded-full bg-cyan-50 px-2.5 py-1 text-[10px] font-semibold text-cyan-700">{action}</span></div>;
}
function DemoMark() { return <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-1 text-[9px] font-semibold text-amber-700"><span className="h-1.5 w-1.5 rounded-full bg-amber-500" />{DEMO}</span>; }

export function TraineesView() {
  return <div className="space-y-4"><div className="stagger-in flex justify-end"><DemoMark /></div><section className="grid gap-3 sm:grid-cols-3">{[["Enrolled trainees", "1,094", Users, "Across 10 classes"], ["Average progress", "73%", Activity, "+6% this month"], ["Need attention", "12", Clock3, "Review their activity"]].map(([label, value, Icon, note]) => { const I = Icon as typeof Users; return <div key={String(label)} className={`${panel} stagger-in`}><div className="flex items-center justify-between"><p className="text-[11px] text-slate-500">{String(label)}</p><I size={16} className="text-cyan-700" /></div><p className="mt-2 text-2xl font-bold text-slate-900">{String(value)}</p><p className="mt-1 text-[10px] text-slate-400">{String(note)}</p></div>; })}</section><section className={`${panel} stagger-in`}><SectionHeading title="Trainee directory" subtitle="Recent learner activity across your classes" action="Sample profiles"/><div className="overflow-x-auto"><table className="w-full min-w-[650px] text-left"><thead><tr className="border-b border-slate-200/70 text-[10px] text-slate-400"><th className="pb-3 font-medium">TRAINEE</th><th className="pb-3 font-medium">CLASS</th><th className="pb-3 font-medium">PROGRESS</th><th className="pb-3 font-medium">STATUS</th><th className="pb-3" /></tr></thead><tbody>{trainees.map(t => <tr key={t.email} className="border-b border-slate-100 last:border-0"><td className="py-3"><div className="flex items-center gap-2.5"><span className={`grid h-8 w-8 place-items-center rounded-full text-[10px] font-bold ${t.color}`}>{t.initials}</span><div><p className="text-[11px] font-semibold text-slate-700">{t.name}</p><p className="text-[10px] text-slate-400">{t.email}</p></div></div></td><td className="text-[11px] text-slate-600">{t.course}</td><td><div className="flex items-center gap-2"><div className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-cyan-500" style={{ width: `${t.progress}%` }} /></div><span className="text-[10px] text-slate-500">{t.progress}%</span></div></td><td><span className={`rounded-full px-2 py-1 text-[9px] font-medium ${t.status === "On track" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}>{t.status}</span></td><td><button aria-label={`More options for ${t.name}`} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"><MoreHorizontal size={15}/></button></td></tr>)}</tbody></table></div></section></div>;
}

export function DiscussionsView() {
  return <div className="space-y-4"><div className="stagger-in flex justify-end"><DemoMark /></div><section className={`${panel} stagger-in`}><SectionHeading title="Class discussions" subtitle="Recent conversations from your learning community" action="3 sample threads"/><div className="space-y-3">{discussions.map(d => <article key={d.title} className="rounded-2xl border border-slate-100 bg-white/60 p-4 transition hover:border-cyan-200"><div className="flex items-start gap-3"><span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-[10px] font-bold ${d.color}`}>{d.initials}</span><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h3 className="text-[12px] font-bold text-slate-800">{d.title}</h3><span className="rounded-full bg-slate-100 px-2 py-0.5 text-[9px] text-slate-500">{d.tag}</span></div><p className="mt-1 text-[11px] leading-relaxed text-slate-500">{d.text}</p><div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[9px] text-slate-400"><span>{d.author}</span><span>·</span><span>{d.course}</span><span>·</span><span>{d.time}</span></div></div><span className="flex items-center gap-1 text-[10px] text-slate-500"><MessageCircle size={13}/>{d.replies}</span></div></article>)}</div><div className="mt-4 flex items-center gap-2 rounded-xl bg-cyan-50/70 p-2"><input aria-label="Write a discussion message" placeholder="Write a message to your classes…" className="min-w-0 flex-1 bg-transparent px-2 text-[11px] outline-none placeholder:text-slate-400"/><button onClick={() => alert("Demo: your message is ready to send when connected to live data.")} className="rounded-lg bg-[#0d5468] p-2 text-white hover:bg-[#0b6a82]" aria-label="Send message"><Send size={14}/></button></div></section></div>;
}

export function GroupsView() {
  return <div className="space-y-4"><div className="stagger-in flex justify-end"><DemoMark /></div><SectionHeading title="Learning groups" subtitle="Cohorts, project teams and their upcoming sessions" action="3 sample groups"/><div className="grid gap-4 lg:grid-cols-3">{groups.map(g => <article key={g.name} className={`${panel} stagger-in overflow-hidden p-0`}><div className={`flex h-24 items-end bg-gradient-to-br ${g.color} p-4`}><span className="grid h-12 w-12 place-items-center rounded-2xl border border-white/40 bg-white/20 text-sm font-bold text-white backdrop-blur">{g.initials}</span><button aria-label={`More options for ${g.name}`} className="ml-auto self-start rounded-lg p-1.5 text-white/80 hover:bg-white/20"><MoreHorizontal size={17}/></button></div><div className="p-4"><h3 className="text-[14px] font-bold text-slate-800">{g.name}</h3><p className="mt-1 text-[10px] text-slate-400">{g.course}</p><div className="mt-4 flex justify-between text-[10px] text-slate-500"><span className="flex items-center gap-1"><Users size={12}/>{g.members} members</span><span>{g.progress}% complete</span></div><div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full bg-gradient-to-r ${g.color}`} style={{width:`${g.progress}%`}}/></div><div className="mt-4 flex items-start gap-2 rounded-xl bg-slate-50 p-2.5 text-[10px] text-slate-600"><CalendarDays size={13} className="mt-0.5 shrink-0 text-cyan-700"/>{g.next}</div></div></article>)}</div></div>;
}

export function LibraryView() {
  return <div className="space-y-4"><div className="stagger-in flex justify-end"><DemoMark /></div><div className={`${panel} stagger-in`}><SectionHeading title="Learning library" subtitle="Shared materials and resources for your classes" action="4 sample resources"/><div className="mb-4 flex items-center gap-2 rounded-xl border border-slate-100 bg-white/70 px-3 py-2"><Search size={14} className="text-slate-400"/><input aria-label="Search library" placeholder="Search resources…" className="w-full bg-transparent text-[11px] outline-none placeholder:text-slate-400"/></div><div className="divide-y divide-slate-100">{resources.map(r => <article key={r.title} className="flex flex-wrap items-center gap-3 py-3 first:pt-0"><span className={`grid h-10 w-10 place-items-center rounded-xl ${r.color}`}><r.Icon size={17}/></span><div className="min-w-0 flex-1"><h3 className="truncate text-[11px] font-semibold text-slate-700">{r.title}</h3><p className="mt-0.5 text-[9px] text-slate-400">{r.type} · {r.course}</p></div><span className="hidden text-[10px] text-slate-400 sm:block">{r.size}</span><span className="w-16 text-right text-[10px] text-slate-400">{r.date}</span><button aria-label={`Open ${r.title}`} onClick={() => alert("Demo resource: connect your files to open this item.")} className="rounded-lg p-2 text-cyan-700 transition hover:bg-cyan-50"><ArrowUpRight size={15}/></button></article>)}</div></div><div className={`${panel} stagger-in flex items-center gap-3`}><span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-50 text-emerald-700"><CheckCircle2 size={17}/></span><div className="flex-1"><p className="text-[11px] font-semibold text-slate-700">Resources are organized by class</p><p className="text-[10px] text-slate-400">Upload and share course files from one place.</p></div><span className="hidden text-[10px] text-slate-500 sm:block">14.2 MB used</span></div></div>;
}
