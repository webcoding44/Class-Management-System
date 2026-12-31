"use client";

import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import {
  Layers,
  LayoutDashboard,
  MessageSquare,
  GraduationCap,
  User,
  Users,
} from "lucide-react";

export type ViewKey =
  | "dashboard"
  | "trainees"
  | "classes"
  | "discussions"
  | "groups"
  | "library";

export const NAV: { key: ViewKey; label: string; Icon: typeof User }[] = [
  { key: "dashboard", label: "Dashboard", Icon: LayoutDashboard },
  { key: "trainees", label: "Trainees", Icon: User },
  { key: "classes", label: "Classes", Icon: GraduationCap },
  { key: "discussions", label: "Discussions", Icon: MessageSquare },
  { key: "groups", label: "Groups", Icon: Users },
  { key: "library", label: "Library", Icon: Layers },
];

export function Sidebar({
  view,
  onChange,
}: {
  view: ViewKey;
  onChange: (v: ViewKey) => void;
}) {
  const nav = useRef<HTMLElement>(null);
  const tile = useRef<HTMLDivElement>(null);
  const icons = useRef<(HTMLSpanElement | null)[]>([]);
  const placed = useRef(false);

  const place = useCallback(
    (animate: boolean) => {
      const idx = NAV.findIndex((n) => n.key === view);
      const icon = icons.current[idx];
      const n = nav.current;
      const t = tile.current;
      if (!icon || !n || !t) return;
      const nr = n.getBoundingClientRect();
      const ir = icon.getBoundingClientRect();
      const to = {
        x: ir.left - nr.left,
        y: ir.top - nr.top,
        width: ir.width,
        height: ir.height,
      };
      if (!animate) {
        gsap.set(t, to);
        return;
      }
      gsap.to(t, { ...to, duration: 0.7, ease: "back.out(1.6)", overwrite: true });
      gsap.fromTo(
        t,
        { scaleY: 1 },
        {
          keyframes: [
            { scaleY: 0.78, scaleX: 1.08, duration: 0.18 },
            { scaleY: 1, scaleX: 1, duration: 0.5, ease: "elastic.out(1,0.5)" },
          ],
        },
      );
      const svg = icon.querySelector("svg");
      if (svg) {
        gsap.fromTo(
          svg,
          { scale: 0.5, rotate: -25 },
          { scale: 1, rotate: 0, duration: 0.8, ease: "elastic.out(1,0.5)" },
        );
      }
    },
    [view],
  );

  useLayoutEffect(() => {
    place(placed.current);
    placed.current = true;
  }, [place]);

  useEffect(() => {
    const onResize = () => place(false);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [place]);

  return (
    <aside className="sb relative z-0 h-[68px] w-full shrink-0 overflow-hidden rounded-[26px] bg-[linear-gradient(180deg,#10596c_0%,#0c4353_55%,#0a3644_100%)] shadow-[0_30px_60px_-20px_rgba(6,48,62,0.65),inset_0_1px_0_rgba(255,255,255,0.12)] md:h-auto md:w-[112px]">
      <div className="sb-glow pointer-events-none absolute -top-20 -left-10 h-56 w-56 rounded-full bg-cyan-300/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 left-0 h-56 w-56 rounded-full bg-teal-300/10 blur-3xl" />
      <nav
        ref={nav}
        className="relative flex h-full flex-row items-center justify-around px-2 md:flex-col md:justify-evenly md:px-0 md:pr-6"
      >
        <div
          ref={tile}
          className="sb-tile absolute top-0 left-0 rounded-2xl bg-white shadow-[0_10px_24px_-6px_rgba(0,0,0,0.4)]"
          style={{ width: 48, height: 48 }}
        />
        {NAV.map(({ key, label, Icon }, i) => {
          const active = key === view;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onChange(key)}
              aria-current={active ? "page" : undefined}
              className="sb-item group relative z-10 flex flex-col items-center gap-1.5 outline-none"
            >
              <span
                ref={(el) => {
                  icons.current[i] = el;
                }}
                className={`grid h-10 w-10 place-items-center rounded-2xl transition-all duration-300 group-hover:scale-110 group-focus-visible:ring-2 group-focus-visible:ring-cyan-300 md:h-12 md:w-12 ${
                  active
                    ? "text-[#0d4a5b]"
                    : "text-white/80 group-hover:bg-white/12 group-hover:text-white"
                }`}
              >
                <Icon size={19} strokeWidth={active ? 2.3 : 1.9} />
              </span>
              <span
                className={`hidden text-[11.5px] transition-all duration-300 md:block ${
                  active
                    ? "font-semibold text-white"
                    : "text-white/75 group-hover:translate-y-px group-hover:text-white"
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
