"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import gsap from "gsap";
import {
  Bell,
  ChevronDown,
  LogOut,
  Search,
  Settings,
  UserRound,
  X,
} from "lucide-react";
import { PopoverPanel } from "./ui";

/* ---------------------------- Magnetic wrapper --------------------------- */
export function Magnetic({
  children,
  strength = 0.35,
  className = "",
}: {
  children: ReactNode;
  strength?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const q = useRef<{ x: (v: number) => void; y: (v: number) => void } | null>(
    null,
  );
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    q.current = {
      x: gsap.quickTo(el, "x", { duration: 0.5, ease: "elastic.out(1,0.6)" }),
      y: gsap.quickTo(el, "y", { duration: 0.5, ease: "elastic.out(1,0.6)" }),
    };
  }, []);
  return (
    <div
      ref={ref}
      className={`inline-block ${className}`}
      onMouseMove={(e) => {
        const el = ref.current;
        if (!el || !q.current) return;
        const r = el.getBoundingClientRect();
        q.current.x((e.clientX - (r.left + r.width / 2)) * strength);
        q.current.y((e.clientY - (r.top + r.height / 2)) * strength);
      }}
      onMouseLeave={() => {
        q.current?.x(0);
        q.current?.y(0);
      }}
    >
      {children}
    </div>
  );
}

const glassBtn =
  "relative flex h-8 w-8 items-center justify-center rounded-full border border-white/80 bg-white/55 text-slate-500 shadow-[0_4px_12px_-6px_rgba(13,70,90,0.4)] backdrop-blur transition-all duration-300 hover:bg-white hover:text-cyan-800 hover:shadow-[0_10px_20px_-8px_rgba(13,90,120,0.55)] active:scale-90";

function Toggle({
  on,
  onClick,
  label,
  hint,
}: {
  on: boolean;
  onClick: () => void;
  label: string;
  hint: string;
}) {
  return (
    <button
      data-pop-item
      type="button"
      onClick={onClick}
      className="flex w-full items-center justify-between gap-3 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-cyan-50"
    >
      <span>
        <span className="block text-[12px] font-semibold text-slate-800">
          {label}
        </span>
        <span className="block text-[10.5px] text-slate-400">{hint}</span>
      </span>
      <span
        className={`relative h-[18px] w-8 shrink-0 rounded-full transition-colors duration-300 ${
          on ? "bg-[#14a07a]" : "bg-slate-300"
        }`}
      >
        <span
          className={`absolute top-[2px] h-[14px] w-[14px] rounded-full bg-white shadow transition-all duration-300 ease-[cubic-bezier(.34,1.56,.64,1)] ${
            on ? "left-[16px]" : "left-[2px]"
          }`}
        />
      </span>
    </button>
  );
}

export type Notice = { id: number; title: string; text: string; time: string };

export function Header({
  query,
  onQuery,
  notices,
  unread,
  onReadAll,
  ambient,
  onAmbient,
  slow,
  onSlow,
  onToast,
}: {
  query: string;
  onQuery: (q: string) => void;
  notices: Notice[];
  unread: number;
  onReadAll: () => void;
  ambient: boolean;
  onAmbient: (v: boolean) => void;
  slow: boolean;
  onSlow: (v: boolean) => void;
  onToast: (msg: string) => void;
}) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [menu, setMenu] = useState<null | "bell" | "settings" | "user">(null);
  const wrap = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const bell = useRef<SVGSVGElement>(null);
  const closeMenu = useCallback(() => setMenu(null), []);

  // expand / collapse search with GSAP
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    gsap.to(el, {
      width: searchOpen ? 230 : 32,
      duration: 0.55,
      ease: "power4.out",
    });
    gsap.to(el.querySelector(".s-input"), {
      opacity: searchOpen ? 1 : 0,
      duration: 0.3,
      delay: searchOpen ? 0.15 : 0,
    });
    if (searchOpen) input.current?.focus();
  }, [searchOpen]);

  // keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      const typing = tag === "INPUT" || tag === "TEXTAREA";
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        setSearchOpen(true);
        input.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const ring = () => {
    if (!bell.current) return;
    gsap.fromTo(
      bell.current,
      { rotate: 0, transformOrigin: "50% 0%" },
      {
        keyframes: [
          { rotate: 22, duration: 0.1 },
          { rotate: -18, duration: 0.12 },
          { rotate: 12, duration: 0.12 },
          { rotate: -8, duration: 0.12 },
          { rotate: 0, duration: 0.15 },
        ],
      },
    );
  };

  return (
    <header className="flex items-center justify-between gap-3">
      <div className="hd-item flex items-center gap-2.5">
        <div className="logo relative h-[26px] w-[30px]">
          <svg viewBox="0 0 60 52" className="h-full w-full drop-shadow">
            <defs>
              <linearGradient id="lg1" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#5fe0e8" />
                <stop offset="1" stopColor="#0d8fb0" />
              </linearGradient>
              <linearGradient id="lg2" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#b2f5ee" />
                <stop offset="1" stopColor="#1fb4b0" />
              </linearGradient>
            </defs>
            <path
              d="M4 12Q4 4 12 4H30Q38 4 38 12V22H50Q56 22 56 28V42Q56 48 50 48H12Q4 48 4 40Z"
              fill="url(#lg1)"
            />
            <path
              d="M4 34C18 24 32 44 56 30V42Q56 48 50 48H12Q4 48 4 40Z"
              fill="url(#lg2)"
            />
          </svg>
        </div>
        <span className="text-[13px] font-semibold text-slate-800">
          Company Name
        </span>
      </div>

      <div className="flex items-center gap-2">
        {/* search */}
        <div className="hd-item">
          <div
            ref={wrap}
            className="relative flex h-8 items-center overflow-hidden rounded-full border border-white/80 bg-white/60 shadow-[0_4px_12px_-6px_rgba(13,70,90,0.4)] backdrop-blur"
            style={{ width: 32 }}
          >
            <button
              type="button"
              aria-label="Search"
              onClick={() => setSearchOpen((v) => !v || !!query)}
              className="z-10 flex h-8 w-8 shrink-0 items-center justify-center text-slate-500 transition-colors hover:text-cyan-800"
            >
              <Search size={14} />
            </button>
            <input
              ref={input}
              value={query}
              onChange={(e) => onQuery(e.target.value)}
              onBlur={() => !query && setSearchOpen(false)}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  onQuery("");
                  setSearchOpen(false);
                  input.current?.blur();
                }
              }}
              placeholder="Search classes…  /"
              className="s-input w-full bg-transparent pr-7 text-[12px] text-slate-700 opacity-0 outline-none placeholder:text-slate-400"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  onQuery("");
                  input.current?.focus();
                }}
                className="absolute right-2 text-slate-400 hover:text-slate-700"
              >
                <X size={12} />
              </button>
            )}
          </div>
        </div>

        {/* notifications */}
        <div className="hd-item relative">
          <button
            type="button"
            aria-label="Notifications"
            className={glassBtn}
            onMouseEnter={ring}
            onClick={() => setMenu(menu === "bell" ? null : "bell")}
          >
            <Bell ref={bell} size={14} />
            {unread > 0 && (
              <span className="absolute top-[5px] right-[6px] flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
              </span>
            )}
          </button>
          <PopoverPanel
            open={menu === "bell"}
            onClose={closeMenu}
            className="top-full right-0 mt-2 w-72"
          >
            <div className="flex items-center justify-between px-2.5 py-2">
              <span className="text-[12px] font-bold text-slate-800">
                Notifications
              </span>
              <button
                type="button"
                onClick={onReadAll}
                className="text-[11px] font-medium text-cyan-700 hover:underline"
              >
                Mark all read
              </button>
            </div>
            {notices.map((n, i) => (
              <div
                key={n.id}
                data-pop-item
                className="flex gap-2.5 rounded-xl px-2.5 py-2 transition-colors hover:bg-cyan-50"
              >
                <span
                  className={`mt-1.5 h-2 w-2 shrink-0 rounded-full transition-colors ${
                    i < unread ? "bg-rose-500" : "bg-slate-300"
                  }`}
                />
                <span className="min-w-0">
                  <span className="block text-[12px] font-semibold text-slate-800">
                    {n.title}
                  </span>
                  <span className="block text-[11px] leading-snug text-slate-500">
                    {n.text}
                  </span>
                  <span className="mt-0.5 block text-[10px] text-slate-400">
                    {n.time}
                  </span>
                </span>
              </div>
            ))}
          </PopoverPanel>
        </div>

        {/* settings */}
        <div className="hd-item relative">
          <button
            type="button"
            aria-label="Settings"
            className={`${glassBtn} group/gear`}
            onClick={() => setMenu(menu === "settings" ? null : "settings")}
          >
            <Settings
              size={14}
              className="transition-transform duration-700 ease-[cubic-bezier(.34,1.56,.64,1)] group-hover/gear:rotate-180"
            />
          </button>
          <PopoverPanel
            open={menu === "settings"}
            onClose={closeMenu}
            className="top-full right-0 mt-2 w-64"
          >
            <p className="px-2.5 py-2 text-[12px] font-bold text-slate-800">
              Preferences
            </p>
            <Toggle
              on={ambient}
              onClick={() => onAmbient(!ambient)}
              label="Animated background"
              hint="Floating light orbs & spotlight"
            />
            <Toggle
              on={slow}
              onClick={() => onSlow(!slow)}
              label="Slow motion"
              hint="Run every animation at 30% speed"
            />
          </PopoverPanel>
        </div>

        {/* user */}
        <div className="hd-item relative">
          <button
            type="button"
            onClick={() => setMenu(menu === "user" ? null : "user")}
            className="group/user flex items-center gap-2 rounded-full border border-white/80 bg-white/55 py-[3px] pr-2.5 pl-[3px] shadow-[0_4px_12px_-6px_rgba(13,70,90,0.4)] backdrop-blur transition-all duration-300 hover:bg-white hover:shadow-[0_10px_20px_-8px_rgba(13,90,120,0.55)]"
          >
            <span className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-[radial-gradient(circle_at_30%_30%,#4b5563,#111827)] text-[11px] font-bold text-white ring-2 ring-white">
              M
            </span>
            <span className="hidden text-left leading-none sm:block">
              <span className="block text-[11.5px] font-semibold text-slate-800">
                Michael
              </span>
              <span className="mt-[3px] block text-[8px] text-slate-400">
                Admin
              </span>
            </span>
            <ChevronDown
              size={13}
              className={`text-slate-400 transition-transform duration-300 ${
                menu === "user" ? "rotate-180" : ""
              }`}
            />
          </button>
          <PopoverPanel
            open={menu === "user"}
            onClose={closeMenu}
            className="top-full right-0 mt-2 w-48"
          >
            <button
              data-pop-item
              type="button"
              onClick={() => {
                closeMenu();
                onToast("Profile opened (demo)");
              }}
              className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-[12px] font-medium text-slate-700 hover:bg-cyan-50"
            >
              <UserRound size={14} /> My profile
            </button>
            <button
              data-pop-item
              type="button"
              onClick={() => {
                closeMenu();
                onToast("Signed out (demo)");
              }}
              className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-[12px] font-medium text-red-600 hover:bg-red-50"
            >
              <LogOut size={14} /> Sign out
            </button>
          </PopoverPanel>
        </div>
      </div>
    </header>
  );
}
