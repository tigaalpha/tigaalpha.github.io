"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Bot, Check, Loader2, RotateCcw, Trash2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  AGENT_COLORS,
  AGENT_COLOR_BY_ID,
  AGENT_EMOJIS,
  AGENT_ICON_IDS,
  MAX_NAME_LENGTH,
  MAX_ROLE_LENGTH,
  cleanEmoji,
  cleanName,
  sameLabel,
  type AgentIconId,
} from "../lib/agent-profiles";
import { AGENT_ICONS, AgentAvatar, iconIdOf, type Department } from "./agent-avatar";

export interface AgentEditorValues {
  name: string;
  role: string;
  group: string;
  colorId: string | null;
  iconId: string | null;
  emoji: string | null;
}

interface AgentEditorProps {
  mode: "add" | "edit";
  // The agent being edited (edit mode only).
  agent?: Department;
  // Departments a new agent can be filed under.
  groups: { slug: string; label: string }[];
  // Labels already in use by OTHER agents (duplicate check).
  takenLabels: string[];
  // Colour preselected for a new agent.
  suggestedColorId: string;
  onClose: () => void;
  // Each handler resolves to an error message, or null when it worked.
  onSave: (values: AgentEditorValues) => Promise<string | null>;
  onDelete?: () => Promise<string | null>;
  onReset?: () => Promise<string | null>;
}

const FIELD =
  "w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20";

export function AgentEditor({
  mode,
  agent,
  groups,
  takenLabels,
  suggestedColorId,
  onClose,
  onSave,
  onDelete,
  onReset,
}: AgentEditorProps) {
  const adding = mode === "add";
  const [name, setName] = useState(adding ? "" : (agent?.label ?? ""));
  const [role, setRole] = useState("");
  const [group, setGroup] = useState(agent?.group ?? "");
  const [colorId, setColorId] = useState<string | null>(adding ? suggestedColorId : (agent?.colorId ?? null));
  const [iconId, setIconId] = useState<string | null>(adding ? "bot" : (agent?.iconId ?? null));
  const [emoji, setEmoji] = useState<string | null>(agent?.emoji ?? null);
  const [tab, setTab] = useState<"icon" | "emoji">(agent?.emoji ? "emoji" : "icon");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const downOnBackdrop = useRef(false);
  const nameRef = useRef<HTMLInputElement>(null);

  // The on-screen keyboard covers the bottom of the layout viewport on phones, and
  // with it the Save button. Follow the VISIBLE area instead so the whole sheet
  // (header, fields, footer) sits above the keyboard.
  const [viewport, setViewport] = useState<{ top: number; height: number } | null>(null);
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const update = () => setViewport({ top: vv.offsetTop, height: vv.height });
    update();
    vv.addEventListener("resize", update);
    vv.addEventListener("scroll", update);
    return () => {
      vv.removeEventListener("resize", update);
      vv.removeEventListener("scroll", update);
    };
  }, []);

  // Esc closes, the page behind stays put while the sheet is open.
  const closeRef = useRef(onClose);
  const busyRef = useRef(busy);
  useEffect(() => {
    closeRef.current = onClose;
    busyRef.current = busy;
  });
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && !busyRef.current) closeRef.current();
    }
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, []);

  useEffect(() => {
    const el = nameRef.current;
    if (!el) return;
    el.focus();
    if (!adding) el.select();
  }, [adding]);

  const colorHex = colorId ? AGENT_COLOR_BY_ID[colorId]?.hex : agent?.hex;
  const previewIcon = iconId && iconId in AGENT_ICONS ? AGENT_ICONS[iconId as AgentIconId] : (agent?.icon ?? Bot);
  const previewBg = agent?.bg ?? "bg-blue-500";
  const activeIconId = iconId ?? (agent && !agent.emoji ? iconIdOf(agent.icon) : null);

  function pickIcon(id: string) {
    setIconId(id);
    setEmoji(null);
  }

  function pickEmoji(value: string) {
    setEmoji(value || null);
    if (value) setIconId(null);
  }

  async function run(action: () => Promise<string | null>) {
    setBusy(true);
    setError(null);
    let message: string | null;
    try {
      message = await action();
    } catch (e) {
      message = e instanceof Error ? e.message : "บันทึกไม่สำเร็จ";
    }
    if (message) {
      setError(message);
      setBusy(false);
      return;
    }
    onClose();
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    const clean = cleanName(name);
    if (!clean) {
      setError("ใส่ชื่อเอเจนต์ก่อน");
      nameRef.current?.focus();
      return;
    }
    if (takenLabels.some((l) => sameLabel(l, clean))) {
      setError(`มีเอเจนต์ชื่อ “${clean}” อยู่แล้ว — ใช้ชื่ออื่น`);
      return;
    }
    void run(() => onSave({ name: clean, role, group, colorId, iconId, emoji }));
  }

  const title = adding ? "เพิ่มเอเจนต์ใหม่" : "แก้ไขเอเจนต์";
  const canDelete = !adding && Boolean(agent?.custom) && Boolean(onDelete);
  const canReset = !adding && !agent?.custom && Boolean(agent?.customized) && Boolean(onReset);

  const sheet = (
    <div
      className="fixed inset-x-0 z-[70] flex items-end justify-center bg-black/50 sm:items-center sm:p-4"
      style={viewport ? { top: viewport.top, height: viewport.height } : { top: 0, bottom: 0 }}
      onPointerDown={(e) => {
        downOnBackdrop.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        // The finger that opened this sheet by a long press lifts over the
        // backdrop; only a press that BEGAN on the backdrop may close it.
        if (e.target === e.currentTarget && downOnBackdrop.current && !busy) onClose();
        downOnBackdrop.current = false;
      }}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onSubmit={submit}
        style={viewport ? { maxHeight: Math.round(viewport.height * 0.92) } : undefined}
        className="flex max-h-[92dvh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl bg-white text-gray-900 shadow-2xl sm:rounded-3xl"
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-gray-100 px-4 py-3">
          <h3 className="text-base font-bold">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="ปิด"
            className="rounded-full p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto overscroll-contain px-4 py-4">
          {/* Preview + name */}
          <div className="flex items-center gap-3">
            <AgentAvatar icon={previewIcon} bg={previewBg} hex={colorHex} emoji={emoji ?? undefined} size={64} />
            <div className="min-w-0 flex-1">
              <label htmlFor="agent-name" className="mb-1 block text-xs font-semibold text-gray-500">
                ชื่อเอเจนต์
              </label>
              <input
                id="agent-name"
                ref={nameRef}
                value={name}
                onChange={(e) => {
                  setName(e.target.value.slice(0, MAX_NAME_LENGTH));
                  setError(null);
                }}
                maxLength={MAX_NAME_LENGTH}
                autoComplete="off"
                enterKeyHint="done"
                placeholder="เช่น รีวิวลูกค้า"
                className={FIELD}
              />
            </div>
          </div>

          {adding && (
            <div>
              <label htmlFor="agent-role" className="mb-1 block text-xs font-semibold text-gray-500">
                หน้าที่ <span className="font-normal text-gray-400">(ไม่ใส่ก็ได้ — สั่งงานทีหลังได้)</span>
              </label>
              <textarea
                id="agent-role"
                value={role}
                onChange={(e) => setRole(e.target.value.slice(0, MAX_ROLE_LENGTH))}
                rows={2}
                placeholder="เช่น ตรวจรีวิวลูกค้าใหม่ทุกวันและสรุปเรื่องที่ต้องตอบ"
                className={cn(FIELD, "resize-none")}
              />
            </div>
          )}

          {(adding || agent?.custom) && groups.length > 0 && (
            <div>
              <label htmlFor="agent-group" className="mb-1 block text-xs font-semibold text-gray-500">
                อยู่ในแผนก
              </label>
              <select id="agent-group" value={group} onChange={(e) => setGroup(e.target.value)} className={FIELD}>
                <option value="">ไม่ระบุแผนก (อิสระ)</option>
                {groups.map((g) => (
                  <option key={g.slug} value={g.slug}>
                    {g.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Look: colour */}
          <div>
            <p className="mb-2 text-xs font-semibold text-gray-500">สี</p>
            <div className="grid grid-cols-6 gap-2">
              {AGENT_COLORS.map((c) => {
                const selected = colorId === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setColorId(c.id)}
                    aria-label={c.label}
                    aria-pressed={selected}
                    className={cn(
                      "flex aspect-square w-full items-center justify-center rounded-full text-white transition-transform active:scale-90",
                      selected && "ring-2 ring-gray-900 ring-offset-2"
                    )}
                    style={{ backgroundColor: c.hex }}
                  >
                    {selected && <Check className="h-4 w-4" strokeWidth={3} />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Look: icon or emoji */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="text-xs font-semibold text-gray-500">หน้าตา</p>
              <div className="flex rounded-lg bg-gray-100 p-0.5 text-xs font-medium">
                {(["icon", "emoji"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTab(t)}
                    aria-pressed={tab === t}
                    className={cn(
                      "rounded-md px-3 py-1",
                      tab === t ? "bg-white text-gray-900 shadow-sm" : "text-gray-500"
                    )}
                  >
                    {t === "icon" ? "ไอคอน" : "อีโมจิ"}
                  </button>
                ))}
              </div>
            </div>

            {tab === "icon" ? (
              <div className="grid grid-cols-7 gap-1.5">
                {AGENT_ICON_IDS.map((id) => {
                  const Icon = AGENT_ICONS[id];
                  const selected = !emoji && activeIconId === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => pickIcon(id)}
                      aria-label={id}
                      aria-pressed={selected}
                      className={cn(
                        "flex aspect-square w-full items-center justify-center rounded-xl border text-gray-600 transition-colors",
                        selected ? "border-blue-500 bg-blue-50 text-blue-600" : "border-gray-200 bg-white hover:bg-gray-50"
                      )}
                    >
                      <Icon className="h-5 w-5" />
                    </button>
                  );
                })}
              </div>
            ) : (
              <div>
                <div className="grid grid-cols-7 gap-1.5">
                  {AGENT_EMOJIS.map((em) => {
                    const selected = emoji === em;
                    return (
                      <button
                        key={em}
                        type="button"
                        onClick={() => pickEmoji(em)}
                        aria-pressed={selected}
                        className={cn(
                          "flex aspect-square w-full items-center justify-center rounded-xl border text-xl",
                          selected ? "border-blue-500 bg-blue-50" : "border-gray-200 bg-white hover:bg-gray-50"
                        )}
                      >
                        {em}
                      </button>
                    );
                  })}
                </div>
                <input
                  value={emoji && !AGENT_EMOJIS.includes(emoji) ? emoji : ""}
                  onChange={(e) => pickEmoji(cleanEmoji(e.target.value))}
                  placeholder="หรือพิมพ์อีโมจิ / ตัวอักษรเอง"
                  aria-label="อีโมจิที่พิมพ์เอง"
                  autoComplete="off"
                  className={cn(FIELD, "mt-2")}
                />
              </div>
            )}
          </div>

          {error && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
              ⚠️ {error}
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="flex shrink-0 items-center gap-2 border-t border-gray-100 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          {canDelete && (
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                if (!confirmDelete) {
                  setConfirmDelete(true);
                  return;
                }
                void run(() => onDelete!());
              }}
              className={cn(
                "inline-flex items-center gap-1 rounded-xl px-3 py-2.5 text-sm font-medium",
                confirmDelete ? "bg-red-600 text-white" : "text-red-600 hover:bg-red-50"
              )}
            >
              <Trash2 className="h-4 w-4" />
              {confirmDelete ? "ยืนยันลบ" : "ลบ"}
            </button>
          )}
          {canReset && (
            <button
              type="button"
              disabled={busy}
              onClick={() => void run(() => onReset!())}
              className="inline-flex items-center gap-1 rounded-xl px-3 py-2.5 text-sm font-medium text-gray-500 hover:bg-gray-100"
            >
              <RotateCcw className="h-4 w-4" />
              คืนค่าเดิม
            </button>
          )}
          <div className="flex-1" />
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="rounded-xl px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-100"
          >
            ยกเลิก
          </button>
          <button
            type="submit"
            disabled={busy}
            className="inline-flex min-w-[96px] items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-60"
          >
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            {adding ? "เพิ่มเอเจนต์" : "บันทึก"}
          </button>
        </div>
      </form>
    </div>
  );

  return createPortal(sheet, document.body);
}
