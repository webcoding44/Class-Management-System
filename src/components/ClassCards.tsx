"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
  CircleCheck,
  CircleOff,
  MoreVertical,
  Pin,
  PinOff,
  Trash2,
  Eye,
} from "lucide-react";
import type { ClassItem } from "@/lib/types";
import { getTheme } from "@/lib/themes";
import {
  Avatars,
  ClassIcon,
  CountUp,
  PopoverPanel,
  ProgressBar,
  StatusDot,
} from "./ui";

export type CardActions = {
  onToggle: (c: ClassItem) => void;
  onDelete: (c: ClassItem) => void;
  onPin: (c: ClassItem) => void;
  onOpen: (c: ClassItem) => void;
};

/* ---------------------------- 3D tilt + glare ---------------------------- */
function useTilt<T extends HTMLElement>(max = 6, lift = 5) {
  const ref = useRef<T>(null);
  const q = useRef<{
    rx: (v: number) => void;
    ry: (v: number) => void;
    y: (v: number) => void;
  } | null>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      gsap.set(el, { transformPerspective: 900 });
      q.current = {
        rx: gsap.quickTo(el, "rotationX", { duration: 0.6, ease: "power3.out" }),
        ry: gsap.quickTo(el, "rotationY", { duration: 0.6, ease: "power3.out" }),
        y: gsap.quickTo(el, "y", { duration: 0.45, ease: "power3.out" }),
      };
    },
    { scope: ref },
  );

  const handlers = {
    onMouseMove: (e: React.MouseEvent) => {
      const el = ref.current;
      if (!el || !q.current) return;
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      q.current.ry((px - 0.5) * max * 2);
      q.current.rx(-(py - 0.5) * max * 2);
      el.style.setProperty("--mx", `${px * 100}%`);
      el.style.setProperty("--my", `${py * 100}%`);
    },
    onMouseEnter: () => q.current?.y(-lift),
    onMouseLeave: () => {
      q.current?.rx(0);
      q.current?.ry(0);
      q.current?.y(0);
    },
  };
  return { ref, handlers };
}

/* ------------------------------- Kebab menu ------------------------------ */
function MenuItem({
  icon,
  children,
  onClick,
  danger,
}: {
  icon: ReactNode;
  children: ReactNode;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      data-pop-item
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={`flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-[12px] font-medium transition-colors ${
        danger
          ? "text-red-600 hover:bg-red-50"
          : "text-slate-700 hover:bg-cyan-50 hover:text-cyan-900"
      }`}
    >
      {icon}
      {children}
    </button>
  );
}

function Kebab({ c, actions }: { c: ClassItem; actions: CardActions }) {
  const [open, setOpen] = useState(false);
  const [up, setUp] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    const card = btn.current?.closest<HTMLElement>("[data-card]");
    if (card) card.style.zIndex = open ? "40" : "";
  }, [open]);

  const active = c.status === "active";
  const done = (fn: (c: ClassItem) => void) => () => {
    close();
    fn(c);
  };

  return (
    <div className="relative" onClick={(e) => e.stopPropagation()}>
      <button
        ref={btn}
        type="button"
        aria-label="More actions"
        onClick={() => {
          if (!open && btn.current) {
            const r = btn.current.getBoundingClientRect();
            setUp(window.innerHeight - r.bottom < 200);
          }
          setOpen((v) => !v);
        }}
        className="flex h-6 w-6 items-center justify-center rounded-full text-slate-400 transition-all duration-200 hover:bg-slate-900/5 hover:text-slate-700 active:scale-90"
      >
        <MoreVertical size={14} />
      </button>
      <PopoverPanel
        open={open}
        onClose={close}
        origin={up ? "bottom right" : "top right"}
        className={`right-0 w-48 ${up ? "bottom-full mb-1" : "top-full mt-1"}`}
      >
        <MenuItem icon={<Eye size={14} />} onClick={done(actions.onOpen)}>
          View details
        </MenuItem>
        <MenuItem
          icon={active ? <CircleOff size={14} /> : <CircleCheck size={14} />}
          onClick={done(actions.onToggle)}
        >
          {active ? "Deactivate class" : "Activate class"}
        </MenuItem>
        <MenuItem
          icon={c.featured ? <PinOff size={14} /> : <Pin size={14} />}
          onClick={done(actions.onPin)}
        >
          {c.featured ? "Unpin from top" : "Pin to top"}
        </MenuItem>
        <div className="my-1 h-px bg-slate-200/70" />
        <MenuItem
          danger
          icon={<Trash2 size={14} />}
          onClick={done(actions.onDelete)}
        >
          Delete class
        </MenuItem>
      </PopoverPanel>
    </div>
  );
}

const isJa = (s: string) => /[\u3040-\u30ff\u4e00-\u9faf]/.test(s);

/* ------------------------------ Featured card ---------------------------- */
export function FeaturedCard({
  c,
  actions,
}: {
  c: ClassItem;
  actions: CardActions;
}) {
  const { ref, handlers } = useTilt<HTMLElement>(3.5, 4);
  const inactive = c.status === "inactive";
  return (
    <article
      ref={ref}
      data-card
      data-id={c.id}
      onClick={() => actions.onOpen(c)}
      {...handlers}
      className={`featured-card stagger-in group/card tilt-card relative cursor-pointer rounded-[26px] border bg-white/55 p-3.5 backdrop-blur-md transition-[box-shadow,border-color] duration-500 hover:shadow-[0_28px_60px_-24px_rgba(13,90,120,0.45)] ${
        inactive ? "border-red-300/80" : "border-white/80"
      }`}
    >
      <div className="glare pointer-events-none absolute inset-0 rounded-[26px] opacity-0 transition-opacity duration-500 group-hover/card:opacity-100" />
      <div className="flex gap-4">
        <div className="relative shrink-0 transition-transform duration-500 ease-[cubic-bezier(.34,1.56,.64,1)] group-hover/card:-rotate-6 group-hover/card:scale-110">
          <div
            className="absolute inset-2 rounded-3xl opacity-40 blur-xl transition-opacity duration-500 group-hover/card:opacity-80"
            style={{ background: getTheme(c.theme).to }}
          />
          <ClassIcon theme={c.theme} size={84} className="relative drop-shadow-lg" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] text-slate-400">
              <CountUp value={c.trainees} /> Trainees
              <span className="mx-1.5 text-slate-300">|</span>
              {c.materials} Materials
            </p>
            <div className="flex items-center gap-1.5">
              <StatusDot active={!inactive} onClick={() => actions.onToggle(c)} />
              <Kebab c={c} actions={actions} />
            </div>
          </div>
          <h3
            lang={isJa(c.title) ? "ja" : undefined}
            className="mt-1 truncate text-[19px] leading-tight font-bold text-slate-900"
          >
            {c.title}
          </h3>
          <p
            lang={isJa(c.description) ? "ja" : undefined}
            className="mt-1.5 line-clamp-2 text-[11.5px] leading-[1.55] text-slate-500"
          >
            {c.description || "No description yet."}
          </p>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-[1.35fr_1fr_1fr] gap-3 rounded-2xl bg-white/75 px-3.5 py-3 shadow-[inset_0_0_0_1px_rgba(255,255,255,.9)]">
        <div>
          <p className="mb-2.5 text-[9.5px] font-medium text-slate-400">
            Class Progress
          </p>
          <ProgressBar
            done={c.progressDone}
            mid={c.progressMid}
            todo={c.progressTodo}
            nodes
          />
        </div>
        <div>
          <p className="mb-1.5 text-[9.5px] font-medium text-slate-400">Trainees</p>
          <Avatars seed={c.id} total={c.trainees} show={5} size={19} />
        </div>
        <div>
          <p className="mb-1.5 text-[9.5px] font-medium text-slate-400">
            Instructor
          </p>
          <div className="flex items-center gap-1.5">
            <span className="flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-full bg-[#d8f2f4] text-[9px] font-semibold text-[#0b7d8a] shadow-[0_0_0_1.5px_#33b6c5,0_0_0_3px_rgba(255,255,255,.9)] transition-transform duration-300 group-hover/card:rotate-[360deg]">
              {c.instructor.charAt(0).toUpperCase()}
            </span>
            <span className="truncate text-[11px] font-semibold text-slate-800">
              {c.instructor}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}

/* -------------------------------- Grid card ------------------------------ */
export function ClassCard({
  c,
  view,
  actions,
}: {
  c: ClassItem;
  view: "grid" | "list";
  actions: CardActions;
}) {
  const { ref, handlers } = useTilt<HTMLElement>(view === "grid" ? 7 : 1.5, 4);
  const inactive = c.status === "inactive";
  const list = view === "list";

  return (
    <article
      ref={ref}
      data-card
      data-id={c.id}
      onClick={() => actions.onOpen(c)}
      {...handlers}
      className={`class-card stagger-in group/card tilt-card relative cursor-pointer rounded-[20px] border bg-white p-3.5 shadow-[0_6px_22px_-14px_rgba(13,70,90,0.35)] transition-[box-shadow,border-color] duration-300 hover:shadow-[0_26px_50px_-22px_rgba(13,90,120,0.5)] ${
        inactive ? "border-red-300" : "border-white"
      } ${list ? "flex flex-wrap items-center gap-x-5 gap-y-3 sm:flex-nowrap" : ""}`}
    >
      <div className="glare pointer-events-none absolute inset-0 rounded-[20px] opacity-0 transition-opacity duration-300 group-hover/card:opacity-100" />
      <div className={list ? "flex min-w-0 flex-1 items-center gap-3" : ""}>
        <div className="flex items-start gap-2.5">
          <div className="shrink-0 transition-transform duration-500 ease-[cubic-bezier(.34,1.56,.64,1)] group-hover/card:-rotate-6 group-hover/card:scale-110">
            <ClassIcon theme={c.theme} size={38} className="drop-shadow-md" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] whitespace-nowrap text-slate-400">
              {c.trainees} Trainees
              <span className="mx-1 text-slate-300">|</span>
              {c.materials} Materials
            </p>
            <h3
              lang={isJa(c.title) ? "ja" : undefined}
              className="mt-0.5 truncate text-[14px] leading-tight font-bold text-slate-900"
            >
              {c.title}
            </h3>
          </div>
        </div>
        <div
          className={`flex items-center gap-1.5 ${list ? "ml-auto" : "mt-2.5"}`}
        >
          <StatusDot active={!inactive} onClick={() => actions.onToggle(c)} />
          <Kebab c={c} actions={actions} />
        </div>
      </div>

      <div
        className={`rounded-[14px] bg-[#e9f2fa] px-3 py-2.5 transition-colors duration-300 group-hover/card:bg-[#e0eefa] ${
          list ? "grid w-full grid-cols-[1.5fr_1fr] gap-4 sm:w-[48%]" : "mt-3 grid grid-cols-[1.35fr_1fr] gap-3"
        }`}
      >
        <div>
          <p className="mb-2 text-[9.5px] font-medium text-slate-400">
            Class Progress
          </p>
          <ProgressBar
            done={c.progressDone}
            mid={c.progressMid}
            todo={c.progressTodo}
          />
        </div>
        <div>
          <p className="mb-1.5 text-[9.5px] font-medium text-slate-400">Trainees</p>
          <Avatars seed={c.id} total={c.trainees} show={2} size={17} />
        </div>
      </div>
    </article>
  );
}
