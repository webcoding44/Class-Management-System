"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { CircleCheck, CircleOff, Loader2, Plus, X } from "lucide-react";
import { THEME_KEYS, getTheme } from "@/lib/themes";
import type { ClassInput, ClassItem } from "@/lib/types";
import { Avatars, ClassIcon, CountUp } from "./ui";

/* --------------------------------- Modal --------------------------------- */
function Modal({
  onClose,
  children,
  width = "max-w-lg",
}: {
  onClose: () => void;
  children: (close: () => void) => ReactNode;
  width?: string;
}) {
  const back = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const closing = useRef(false);

  const close = () => {
    if (closing.current) return;
    closing.current = true;
    gsap
      .timeline({ onComplete: onClose })
      .to(panel.current, { y: 20, scale: 0.95, opacity: 0, duration: 0.25, ease: "power2.in" })
      .to(back.current, { opacity: 0, duration: 0.2 }, "<");
  };

  useGSAP(() => {
    gsap.from(back.current, { opacity: 0, duration: 0.3 });
    gsap.from(panel.current, {
      y: 50,
      scale: 0.9,
      opacity: 0,
      duration: 0.6,
      ease: "back.out(1.6)",
    });
    gsap.from("[data-m-item]", {
      y: 14,
      opacity: 0,
      duration: 0.45,
      stagger: 0.05,
      delay: 0.2,
      ease: "power3.out",
    });
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
      <div
        ref={back}
        onClick={close}
        className="absolute inset-0 bg-[#06303d]/45 backdrop-blur-md"
      />
      <div
        ref={panel}
        role="dialog"
        aria-modal
        className={`relative w-full ${width} rounded-[28px] border border-white/80 bg-[linear-gradient(135deg,rgba(255,255,255,.95),rgba(236,245,252,.92))] p-6 shadow-[0_40px_90px_-20px_rgba(6,48,62,0.6)]`}
      >
        <button
          type="button"
          aria-label="Close"
          onClick={close}
          className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full text-slate-400 transition-all duration-300 hover:rotate-90 hover:bg-slate-900/5 hover:text-slate-700"
        >
          <X size={16} />
        </button>
        {children(close)}
      </div>
    </div>
  );
}

const field =
  "w-full rounded-xl border border-slate-200 bg-white/80 px-3 py-2.5 text-[13px] text-slate-800 outline-none transition-all duration-200 placeholder:text-slate-400 focus:border-cyan-500 focus:bg-white focus:shadow-[0_0_0_4px_rgba(34,180,214,0.15)]";

/* ----------------------------- Create class ------------------------------ */
export function CreateClassModal({
  onClose,
  onCreate,
}: {
  onClose: () => void;
  onCreate: (input: ClassInput) => Promise<void>;
}) {
  const [f, setF] = useState<ClassInput>({
    title: "",
    description: "",
    theme: "blue",
    trainees: 30,
    materials: 10,
    instructor: "",
  });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  return (
    <Modal onClose={onClose}>
      {(close) => (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (f.title.trim().length < 2) {
              setErr("Please enter a class title (min. 2 characters).");
              gsap.fromTo(
                "[data-title]",
                { x: -6 },
                { x: 0, duration: 0.5, ease: "elastic.out(1,0.3)" },
              );
              return;
            }
            setBusy(true);
            try {
              await onCreate(f);
              close();
            } catch {
              setErr("Something went wrong. Please try again.");
              setBusy(false);
            }
          }}
        >
          <div data-m-item className="flex items-center gap-4">
            <div key={f.theme} className="icon-pop">
              <ClassIcon theme={f.theme} size={64} className="drop-shadow-lg" />
            </div>
            <div>
              <h2 className="text-[20px] font-bold text-slate-900">
                Create class
              </h2>
              <p className="text-[12px] text-slate-500">
                Set up a new class for your trainees.
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-3.5">
            <label data-m-item className="block">
              <span className="mb-1 block text-[11px] font-semibold text-slate-500">
                Title
              </span>
              <input
                data-title
                autoFocus
                value={f.title}
                maxLength={80}
                onChange={(e) => {
                  setErr("");
                  setF({ ...f, title: e.target.value });
                }}
                placeholder="e.g. React for Beginners"
                className={field}
              />
            </label>
            <label data-m-item className="block">
              <span className="mb-1 block text-[11px] font-semibold text-slate-500">
                Description
              </span>
              <textarea
                value={f.description}
                maxLength={300}
                rows={2}
                onChange={(e) => setF({ ...f, description: e.target.value })}
                placeholder="What will trainees learn?"
                className={`${field} resize-none`}
              />
            </label>
            <div data-m-item className="grid grid-cols-3 gap-3">
              <label className="block">
                <span className="mb-1 block text-[11px] font-semibold text-slate-500">
                  Instructor
                </span>
                <input
                  value={f.instructor}
                  onChange={(e) => setF({ ...f, instructor: e.target.value })}
                  placeholder="Name"
                  className={field}
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-[11px] font-semibold text-slate-500">
                  Trainees
                </span>
                <input
                  type="number"
                  min={0}
                  value={f.trainees}
                  onChange={(e) => setF({ ...f, trainees: Number(e.target.value) })}
                  className={field}
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-[11px] font-semibold text-slate-500">
                  Materials
                </span>
                <input
                  type="number"
                  min={0}
                  value={f.materials}
                  onChange={(e) => setF({ ...f, materials: Number(e.target.value) })}
                  className={field}
                />
              </label>
            </div>
            <div data-m-item>
              <span className="mb-1.5 block text-[11px] font-semibold text-slate-500">
                Color
              </span>
              <div className="flex flex-wrap gap-2">
                {THEME_KEYS.map((k) => {
                  const t = getTheme(k);
                  const on = f.theme === k;
                  return (
                    <button
                      key={k}
                      type="button"
                      aria-label={k}
                      onClick={() => setF({ ...f, theme: k })}
                      className={`h-8 w-8 rounded-full transition-all duration-300 hover:scale-110 ${
                        on ? "scale-110 ring-2 ring-offset-2 ring-offset-white" : ""
                      }`}
                      style={
                        {
                          background: `linear-gradient(135deg, ${t.from}, ${t.to})`,
                          "--tw-ring-color": t.to,
                        } as React.CSSProperties
                      }
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {err && (
            <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-[12px] text-red-600">
              {err}
            </p>
          )}

          <div data-m-item className="mt-6 flex justify-end gap-2.5">
            <button
              type="button"
              onClick={close}
              className="rounded-xl px-4 py-2.5 text-[12px] font-semibold text-slate-500 transition-colors hover:bg-slate-900/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="btn-sheen relative flex items-center gap-2 overflow-hidden rounded-xl bg-[#0d5468] px-5 py-2.5 text-[12px] font-bold tracking-wide text-white shadow-[0_12px_24px_-10px_rgba(13,84,104,0.9)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#0b6a82] disabled:opacity-60"
            >
              {busy ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
              Create class
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}

/* ------------------------------- Details --------------------------------- */
export function DetailModal({
  c,
  onClose,
  onToggle,
}: {
  c: ClassItem;
  onClose: () => void;
  onToggle: (c: ClassItem) => void;
}) {
  const sum = Math.max(1, c.progressDone + c.progressMid + c.progressTodo);
  const rows = [
    { label: "Completed", v: c.progressDone, color: "#2fbf8a" },
    { label: "In progress", v: c.progressMid, color: "#f7cd73" },
    { label: "Remaining", v: c.progressTodo, color: "#cbd1d9" },
  ];
  const active = c.status === "active";
  return (
    <Modal onClose={onClose} width="max-w-xl">
      {(close) => (
        <DetailBody
          c={c}
          rows={rows}
          sum={sum}
          active={active}
          onToggle={onToggle}
          close={close}
        />
      )}
    </Modal>
  );
}

function DetailBody({
  c,
  rows,
  sum,
  active,
  onToggle,
  close,
}: {
  c: ClassItem;
  rows: { label: string; v: number; color: string }[];
  sum: number;
  active: boolean;
  onToggle: (c: ClassItem) => void;
  close: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      gsap.from(".d-bar", {
        width: 0,
        duration: 1.1,
        ease: "power3.out",
        stagger: 0.12,
        delay: 0.35,
      });
    },
    { scope: ref },
  );
  return (
    <div ref={ref}>
      <div data-m-item className="flex items-center gap-4">
        <ClassIcon theme={c.theme} size={76} className="drop-shadow-xl" />
        <div className="min-w-0">
          <p className="text-[11px] text-slate-400">
            <CountUp value={c.trainees} delay={0.3} /> Trainees
            <span className="mx-1.5 text-slate-300">|</span>
            {c.materials} Materials
          </p>
          <h2 className="truncate text-[22px] font-bold text-slate-900">
            {c.title}
          </h2>
          <span
            className={`mt-1 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ${
              active ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-600"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                active ? "bg-emerald-500" : "bg-red-500"
              }`}
            />
            {active ? "Active" : "Inactive"}
          </span>
        </div>
      </div>

      <p data-m-item className="mt-4 text-[12.5px] leading-relaxed text-slate-500">
        {c.description || "No description yet."}
      </p>

      <div data-m-item className="mt-5 rounded-2xl bg-[#e9f2fa] p-4">
        <p className="mb-3 text-[11px] font-semibold text-slate-500">
          Class progress
        </p>
        <div className="space-y-2.5">
          {rows.map((r) => (
            <div key={r.label} className="flex items-center gap-3">
              <span className="w-20 text-[11px] text-slate-500">{r.label}</span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/80">
                <div
                  className="d-bar h-full rounded-full"
                  style={{ width: `${(r.v / sum) * 100}%`, background: r.color }}
                />
              </div>
              <span className="w-12 text-right text-[11px] font-semibold text-slate-700">
                {Math.round((r.v / sum) * 100)}%
              </span>
            </div>
          ))}
        </div>
      </div>

      <div data-m-item className="mt-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Avatars seed={c.id} total={c.trainees} show={5} size={22} />
          <div className="flex items-center gap-2 border-l border-slate-200 pl-4">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#d8f2f4] text-[10px] font-bold text-[#0b7d8a]">
              {c.instructor.charAt(0).toUpperCase()}
            </span>
            <span>
              <span className="block text-[9px] text-slate-400">Instructor</span>
              <span className="block text-[12px] font-semibold text-slate-800">
                {c.instructor}
              </span>
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            onToggle(c);
            close();
          }}
          className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-[12px] font-semibold transition-all duration-300 hover:-translate-y-0.5 ${
            active
              ? "bg-red-50 text-red-600 hover:bg-red-100"
              : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
          }`}
        >
          {active ? <CircleOff size={14} /> : <CircleCheck size={14} />}
          {active ? "Deactivate" : "Activate"}
        </button>
      </div>
    </div>
  );
}

/* --------------------------------- Toasts -------------------------------- */
export type ToastItem = { id: number; text: string };

function Toast({ t, onDone }: { t: ToastItem; onDone: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      gsap
        .timeline({ onComplete: onDone })
        .from(ref.current, { y: 40, opacity: 0, scale: 0.9, duration: 0.5, ease: "back.out(2)" })
        .to(ref.current, { y: -10, opacity: 0, scale: 0.95, duration: 0.35, ease: "power2.in" }, "+=2.4");
      gsap.from(".t-bar", { scaleX: 0, transformOrigin: "left", duration: 2.7, ease: "none", delay: 0.4 });
    },
    { scope: ref },
  );
  return (
    <div
      ref={ref}
      className="relative overflow-hidden rounded-2xl bg-[#0b3a49] px-4 py-3 text-[12.5px] font-medium text-white shadow-[0_20px_40px_-12px_rgba(6,48,62,0.7)]"
    >
      <span className="mr-2 inline-block h-2 w-2 rounded-full bg-emerald-400" />
      {t.text}
      <span className="t-bar absolute bottom-0 left-0 h-[2px] w-full bg-cyan-300/80" />
    </div>
  );
}

export function Toasts({
  items,
  onDone,
}: {
  items: ToastItem[];
  onDone: (id: number) => void;
}) {
  return (
    <div className="pointer-events-none fixed bottom-6 left-1/2 z-[90] flex -translate-x-1/2 flex-col items-center gap-2">
      {items.map((t) => (
        <Toast key={t.id} t={t} onDone={() => onDone(t.id)} />
      ))}
    </div>
  );
}
