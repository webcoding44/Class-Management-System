"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { Flip } from "gsap/Flip";
import { useGSAP } from "@gsap/react";
import {
  ArrowLeft,
  BookPlus,
  Check,
  Filter,
  LayoutGrid,
  List,
  SearchX,
} from "lucide-react";
import type { ClassInput, ClassItem } from "@/lib/types";
import { ClassCard, FeaturedCard, type CardActions } from "./ClassCards";
import { Header, Magnetic, type Notice } from "./Header";
import { CreateClassModal, DetailModal, Toasts, type ToastItem } from "./Modals";
import { NAV, Sidebar, type ViewKey } from "./Sidebar";
import { PopoverPanel, CountUp } from "./ui";
import { OverviewView, PlaceholderView, ViewWrap } from "./Views";

gsap.registerPlugin(useGSAP, Flip);

type Layout = "grid" | "list";
type Filter = "all" | "active" | "inactive";

const NOTICES: Notice[] = [
  { id: 1, title: "New trainees joined", text: "12 trainees enrolled in JavaScript Essentials.", time: "5 min ago" },
  { id: 2, title: "Material uploaded", text: "David Wallace added “Closures deep dive”.", time: "1 hour ago" },
  { id: 3, title: "Class deactivated", text: "Problem Solving was paused by an admin.", time: "Yesterday" },
  { id: 4, title: "Weekly report ready", text: "Your learning report for last week is ready.", time: "2 days ago" },
];

export default function Dashboard({ initial }: { initial: ClassItem[] }) {
  const [classes, setClasses] = useState(initial);
  const [view, setView] = useState<ViewKey>("classes");
  const [layout, setLayout] = useState<Layout>("grid");
  const [filter, setFilter] = useState<Filter>("all");
  const [filterOpen, setFilterOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [creating, setCreating] = useState(false);
  const [detailId, setDetailId] = useState<number | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [introDone, setIntroDone] = useState(false);
  const [ambient, setAmbient] = useState(true);
  const [slow, setSlow] = useState(false);
  const [unread, setUnread] = useState(3);

  const root = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const thumb = useRef<HTMLSpanElement>(null);
  const flipState = useRef<ReturnType<typeof Flip.getState> | null>(null);
  const orbs = useRef<gsap.core.Tween[]>([]);

  /* -------------------------------- helpers -------------------------------- */
  const capture = () => {
    flipState.current = Flip.getState(".class-card");
  };
  const toast = useCallback((text: string) => {
    setToasts((t) => [...t, { id: Date.now() + Math.random(), text }]);
  }, []);

  const featured = useMemo(() => classes.filter((c) => c.featured).slice(0, 2), [classes]);
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return classes.filter(
      (c) =>
        (filter === "all" || c.status === filter) &&
        (!q ||
          c.title.toLowerCase().includes(q) ||
          c.instructor.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q)),
    );
  }, [classes, filter, query]);

  const counts = useMemo(
    () => ({
      all: classes.length,
      active: classes.filter((c) => c.status === "active").length,
      inactive: classes.filter((c) => c.status === "inactive").length,
    }),
    [classes],
  );

  /* ---------------------------- Flip layout changes ------------------------- */
  useLayoutEffect(() => {
    const s = flipState.current;
    if (!s) return;
    flipState.current = null;
    const targets = gsap.utils.toArray<HTMLElement>(".class-card");
    Flip.from(s, {
      targets,
      duration: 0.75,
      ease: "power3.inOut",
      stagger: 0.015,
      onEnter: (els) =>
        gsap.fromTo(
          els,
          { opacity: 0, scale: 0.7, y: 20 },
          { opacity: 1, scale: 1, y: 0, duration: 0.6, ease: "back.out(1.6)", delay: 0.15 },
        ),
    });
  }, [visible, layout]);

  /* -------------------------------- intro --------------------------------- */
  useGSAP(
    () => {
      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        onComplete: () => setIntroDone(true),
      });
      tl.from(".frame-shell", { scale: 0.93, opacity: 0, y: 40, duration: 1.1 })
        .from(".sb", { xPercent: -25, opacity: 0, duration: 0.9 }, "-=0.7")
        .from(".sb-item", { x: -22, opacity: 0, stagger: 0.07, duration: 0.6 }, "-=0.6")
        .from(".sb-tile", { scale: 0, duration: 0.7, ease: "back.out(2.4)" }, "-=0.55")
        .from(".hd-item", { y: -22, opacity: 0, stagger: 0.07, duration: 0.6 }, "-=0.8")
        .from(".page-head", { y: 22, opacity: 0, duration: 0.6 }, "-=0.55");

      // ambient orbs
      gsap.utils.toArray<HTMLElement>(".orb").forEach((el, i) => {
        orbs.current.push(
          gsap.to(el, {
            x: gsap.utils.random(-80, 80),
            y: gsap.utils.random(-60, 60),
            scale: gsap.utils.random(0.85, 1.25),
            duration: gsap.utils.random(7, 11),
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1,
            delay: i * 0.4,
          }),
        );
      });

      // mouse spotlight
      const spot = root.current?.querySelector<HTMLElement>(".spot");
      if (spot) {
        const sx = gsap.quickTo(spot, "x", { duration: 0.9, ease: "power3.out" });
        const sy = gsap.quickTo(spot, "y", { duration: 0.9, ease: "power3.out" });
        const move = (e: MouseEvent) => {
          sx(e.clientX - 260);
          sy(e.clientY - 260);
        };
        window.addEventListener("mousemove", move);
        return () => window.removeEventListener("mousemove", move);
      }
    },
    { scope: root },
  );

  useEffect(() => {
    orbs.current.forEach((t) => (ambient ? t.play() : t.pause()));
    gsap.to(".orb, .spot", { opacity: ambient ? 1 : 0, duration: 0.6 });
  }, [ambient]);

  useEffect(() => {
    gsap.globalTimeline.timeScale(slow ? 0.3 : 1);
    return () => {
      gsap.globalTimeline.timeScale(1);
    };
  }, [slow]);

  /* ------------------------- view toggle thumb animation -------------------- */
  useEffect(() => {
    if (!thumb.current) return;
    gsap.to(thumb.current, {
      x: layout === "grid" ? 0 : 36,
      duration: 0.55,
      ease: "back.out(1.8)",
    });
  }, [layout, view]);

  /* ------------------------------ view switching ---------------------------- */
  useLayoutEffect(() => {
    if (content.current) gsap.set(content.current, { opacity: 1, y: 0 });
  }, [view]);

  const changeView = (v: ViewKey) => {
    if (v === view) return;
    setFilterOpen(false);
    gsap.to(content.current, {
      opacity: 0,
      y: -14,
      duration: 0.22,
      ease: "power2.in",
      onComplete: () => setView(v),
    });
  };

  /* -------------------------------- actions -------------------------------- */
  const toggleStatus = async (c: ClassItem) => {
    const next = c.status === "active" ? "inactive" : "active";
    capture();
    setClasses((all) => all.map((x) => (x.id === c.id ? { ...x, status: next } : x)));
    toast(`${c.title} is now ${next}`);
    const res = await fetch(`/api/classes/${c.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    }).catch(() => null);
    if (!res || !res.ok) {
      capture();
      setClasses((all) => all.map((x) => (x.id === c.id ? { ...x, status: c.status } : x)));
      toast("Could not update the class");
    }
  };

  const removeClass = async (c: ClassItem) => {
    capture();
    const prev = classes;
    setClasses((all) => all.filter((x) => x.id !== c.id));
    if (detailId === c.id) setDetailId(null);
    toast(`${c.title} deleted`);
    const res = await fetch(`/api/classes/${c.id}`, { method: "DELETE" }).catch(() => null);
    if (!res || !res.ok) {
      capture();
      setClasses(prev);
      toast("Could not delete the class");
    }
  };

  const pinClass = async (c: ClassItem) => {
    const next = !c.featured;
    const res = await fetch(`/api/classes/${c.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ featured: next }),
    }).catch(() => null);
    if (!res || !res.ok) return toast("Could not update the class");
    const list = await fetch("/api/classes", { cache: "no-store" })
      .then((r) => r.json() as Promise<ClassItem[]>)
      .catch(() => null);
    if (list) {
      capture();
      setClasses(list);
    }
    toast(next ? `${c.title} pinned to top` : `${c.title} unpinned`);
  };

  const createClass = async (input: ClassInput) => {
    const res = await fetch("/api/classes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    if (!res.ok) throw new Error("failed");
    const created = (await res.json()) as ClassItem;
    capture();
    setFilter("all");
    setQuery("");
    setClasses((all) => [created, ...all]);
    toast(`${created.title} created`);
  };

  const actions: CardActions = {
    onToggle: toggleStatus,
    onDelete: removeClass,
    onPin: pinClass,
    onOpen: (c) => setDetailId(c.id),
  };

  const detail = classes.find((c) => c.id === detailId) ?? null;
  const label = NAV.find((n) => n.key === view)?.label ?? "Classes";
  const title = view === "dashboard" ? "Overview" : label;

  /* ---------------------------------- UI ----------------------------------- */
  return (
    <div
      ref={root}
      className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-[linear-gradient(135deg,#dbe9ef_0%,#e3ecf5_40%,#ece6f2_75%,#f3e7ea_100%)] p-3 md:p-8"
    >
      {/* ambient background */}
      <div className="pointer-events-none absolute inset-0">
        <div className="orb absolute -top-24 left-[8%] h-[420px] w-[420px] rounded-full bg-cyan-300/40 blur-[90px]" />
        <div className="orb absolute top-[30%] -right-24 h-[460px] w-[460px] rounded-full bg-violet-300/40 blur-[100px]" />
        <div className="orb absolute -bottom-32 left-[20%] h-[420px] w-[420px] rounded-full bg-rose-200/60 blur-[90px]" />
        <div className="orb absolute bottom-[10%] -left-20 h-[300px] w-[300px] rounded-full bg-emerald-200/50 blur-[80px]" />
        <div className="spot absolute top-0 left-0 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.75),transparent_65%)]" />
      </div>

      <div className="frame-shell relative w-full max-w-[1360px] rounded-[30px] bg-[linear-gradient(135deg,#34d3e8_0%,#1aa0cf_45%,#0d5a70_100%)] p-[2.5px] shadow-[0_40px_90px_-30px_rgba(6,60,80,0.55)] md:rounded-[46px]">
        <div className="flex h-[calc(100dvh-1.5rem)] max-h-[900px] min-h-[560px] flex-col-reverse gap-3 overflow-hidden rounded-[28px] bg-[radial-gradient(circle_at_0%_100%,#f6e6e3_0%,transparent_35%),radial-gradient(circle_at_100%_60%,#e4e1f6_0%,transparent_40%),linear-gradient(135deg,#dfedf3_0%,#e6eef7_50%,#eceaf6_100%)] p-3 md:h-[calc(100dvh-4rem)] md:flex-row md:gap-0 md:rounded-[44px] md:p-6">
          <Sidebar view={view} onChange={changeView} />

          <main className="relative z-10 flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-[24px] border border-white/70 bg-[linear-gradient(100deg,rgba(255,255,255,0.82)_0%,rgba(236,245,251,0.6)_35%,rgba(240,238,252,0.55)_100%)] shadow-[0_30px_60px_-30px_rgba(13,70,90,0.35)] backdrop-blur-2xl md:-ml-7 md:rounded-[28px] md:pl-7">
            <div className="px-4 pt-4 md:px-6 md:pt-5">
              <Header
                query={query}
                onQuery={(q) => {
                  if (view !== "classes") changeView("classes");
                  capture();
                  setQuery(q);
                }}
                notices={NOTICES}
                unread={unread}
                onReadAll={() => setUnread(0)}
                ambient={ambient}
                onAmbient={setAmbient}
                slow={slow}
                onSlow={setSlow}
                onToast={toast}
              />
            </div>

            <div className="page-head flex flex-wrap items-end justify-between gap-3 px-4 pt-4 pb-3 md:px-6">
              <div>
                <button
                  type="button"
                  onClick={() => changeView("dashboard")}
                  className="group relative text-[10.5px] text-slate-500 transition-colors hover:text-cyan-800"
                >
                  Dashboard
                  <span className="absolute -bottom-0.5 left-0 h-px w-0 bg-cyan-700 transition-all duration-300 group-hover:w-full" />
                </button>
                <div className="mt-0.5 flex items-center gap-2">
                  {view !== "dashboard" && (
                    <button
                      type="button"
                      aria-label="Back"
                      onClick={() => changeView(view === "classes" ? "dashboard" : "classes")}
                      className="group/back -ml-1 flex h-7 w-7 items-center justify-center rounded-full text-slate-600 transition-all hover:bg-white hover:text-cyan-800"
                    >
                      <ArrowLeft size={16} className="transition-transform duration-300 group-hover/back:-translate-x-0.5" />
                    </button>
                  )}
                  <h1 key={title} className="title-in text-[24px] leading-none font-bold text-slate-900">
                    {title}
                  </h1>
                </div>
              </div>

              {view === "classes" && (
                <div className="flex items-center gap-2">
                  <div className="relative flex gap-1 rounded-xl border border-white/80 bg-white/60 p-1 shadow-[0_4px_12px_-6px_rgba(13,70,90,0.4)] backdrop-blur">
                    <span
                      ref={thumb}
                      className="absolute top-1 left-1 h-7 w-8 rounded-lg bg-[#0d5468] shadow-[0_6px_14px_-4px_rgba(13,84,104,0.8)]"
                    />
                    {(
                      [
                        ["grid", LayoutGrid, "Grid view"],
                        ["list", List, "List view"],
                      ] as const
                    ).map(([k, Icon, name]) => (
                      <button
                        key={k}
                        type="button"
                        aria-label={name}
                        title={name}
                        onClick={() => {
                          if (layout === k) return;
                          capture();
                          setLayout(k);
                        }}
                        className={`relative z-10 flex h-7 w-8 items-center justify-center rounded-lg transition-all duration-300 hover:scale-110 ${
                          layout === k ? "text-white" : "text-slate-500 hover:text-cyan-800"
                        }`}
                      >
                        <Icon size={14} />
                      </button>
                    ))}
                  </div>

                  <div className="relative">
                    <button
                      type="button"
                      aria-label="Filter"
                      onClick={() => setFilterOpen((v) => !v)}
                      className={`relative flex h-9 w-9 items-center justify-center rounded-xl border border-white/80 bg-white/60 text-slate-500 shadow-[0_4px_12px_-6px_rgba(13,70,90,0.4)] backdrop-blur transition-all duration-300 hover:-translate-y-0.5 hover:bg-white hover:text-cyan-800 ${
                        filterOpen ? "bg-white text-cyan-800" : ""
                      }`}
                    >
                      <Filter size={14} />
                      {filter !== "all" && (
                        <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-cyan-500 ring-2 ring-white" />
                      )}
                    </button>
                    <PopoverPanel
                      open={filterOpen}
                      onClose={() => setFilterOpen(false)}
                      className="top-full right-0 mt-2 w-44"
                    >
                      {(["all", "active", "inactive"] as const).map((f) => (
                        <button
                          key={f}
                          data-pop-item
                          type="button"
                          onClick={() => {
                            capture();
                            setFilter(f);
                            setFilterOpen(false);
                          }}
                          className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-[12px] font-medium text-slate-700 transition-colors hover:bg-cyan-50"
                        >
                          <span className="flex items-center gap-2 capitalize">
                            {filter === f ? (
                              <Check size={13} className="text-cyan-700" />
                            ) : (
                              <span className="w-[13px]" />
                            )}
                            {f}
                          </span>
                          <span className="rounded-full bg-slate-100 px-1.5 text-[10px] text-slate-500">
                            {counts[f]}
                          </span>
                        </button>
                      ))}
                    </PopoverPanel>
                  </div>

                  <Magnetic strength={0.25}>
                    <button
                      type="button"
                      onClick={() => setCreating(true)}
                      className="btn-sheen relative flex h-9 items-center gap-2 overflow-hidden rounded-xl bg-[#0d5468] px-4 text-[10.5px] font-bold tracking-[0.08em] text-white uppercase shadow-[0_12px_24px_-10px_rgba(13,84,104,0.9)] transition-colors duration-300 hover:bg-[#0b6a82] active:scale-95"
                    >
                      <BookPlus size={14} />
                      Create class
                    </button>
                  </Magnetic>
                </div>
              )}
            </div>

            <div ref={content} className="scroll-slim min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-4 pt-2 pb-6 md:px-6">
              <ViewWrap key={view} delay={introDone ? 0 : 1.15}>
                {view === "classes" && (
                  <>
                    {featured.length > 0 && (
                      <section className="grid gap-4 lg:grid-cols-2">
                        {featured.map((c) => (
                          <FeaturedCard key={c.id} c={c} actions={actions} />
                        ))}
                      </section>
                    )}

                    <div className="stagger-in mt-6 mb-3 flex items-center gap-2">
                      <h2 className="text-[15px] font-bold text-slate-900">All Classes</h2>
                      <span className="rounded-full bg-white/80 px-2 py-0.5 text-[10.5px] font-semibold text-slate-500">
                        <CountUp value={visible.length} delay={1} />
                      </span>
                      {(query || filter !== "all") && (
                        <button
                          type="button"
                          onClick={() => {
                            capture();
                            setQuery("");
                            setFilter("all");
                          }}
                          className="ml-1 text-[11px] font-medium text-cyan-700 hover:underline"
                        >
                          Reset filters
                        </button>
                      )}
                    </div>

                    <div
                      className={
                        layout === "grid"
                          ? "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                          : "flex flex-col gap-3"
                      }
                    >
                      {visible.map((c) => (
                        <ClassCard key={c.id} c={c} view={layout} actions={actions} />
                      ))}
                    </div>

                    {visible.length === 0 && (
                      <div className="flex flex-col items-center py-14 text-center">
                        <span className="mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-white/80 text-slate-400">
                          <SearchX size={24} />
                        </span>
                        <p className="text-[14px] font-semibold text-slate-700">No classes found</p>
                        <p className="text-[12px] text-slate-400">Try a different search or filter.</p>
                      </div>
                    )}
                  </>
                )}
                {view === "dashboard" && <OverviewView classes={classes} />}
                {view !== "classes" && view !== "dashboard" && (
                  <PlaceholderView view={view} onBack={() => changeView("classes")} />
                )}
              </ViewWrap>
            </div>
          </main>
        </div>
      </div>

      {creating && (
        <CreateClassModal onClose={() => setCreating(false)} onCreate={createClass} />
      )}
      {detail && (
        <DetailModal c={detail} onClose={() => setDetailId(null)} onToggle={toggleStatus} />
      )}
      <Toasts items={toasts} onDone={(id) => setToasts((t) => t.filter((x) => x.id !== id))} />
    </div>
  );
}
