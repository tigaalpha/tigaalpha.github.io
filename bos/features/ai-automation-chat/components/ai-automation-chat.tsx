"use client";

import { useEffect, useRef, useState } from "react";
import {
  MessageSquare,
  Send,
  ArrowLeft,
  Plus,
  Megaphone,
  TrendingUp,
  Shield,
  Settings,
  Users,
  ShoppingCart,
  Headphones,
  Share2,
  Target,
  Loader2,
  Cpu,
  Bot,
} from "lucide-react";
import { createClient } from "@/services/supabase/client";
import { createRepositories } from "@/services/repositories";
import { DEFAULT_CHAT_MODEL_ID } from "@/lib/chat-models";
import { ChatModelOptions } from "@/components/chat-model-options";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { Tables } from "@/types/database";
import { AgentEditor, type AgentEditorValues } from "./agent-editor";
import { AGENT_ICONS, DeptAvatar, type Department } from "./agent-avatar";
import {
  AGENT_COLORS,
  AGENT_COLOR_BY_ID,
  CUSTOM_DEPARTMENTS_KEY,
  MAX_CUSTOM_AGENTS,
  PROFILES_KEY,
  buildAgentRecord,
  cleanName,
  hashSlug,
  orderAgents,
  parseCustomRecords,
  parseProfiles,
  patchProfile,
  removeProfile,
  renameInPersona,
  sameLabel,
  serializeCustomRecords,
  serializeProfiles,
  type AgentIconId,
  type AgentProfiles,
  type CustomAgentRecord,
} from "../lib/agent-profiles";
import { useLongPress } from "../lib/use-long-press";

/* ── Department registry ──────────────────────────────────────────────── */
// The built-in departments. baseLabel / look overrides are filled in by
// buildDepartments() from the owner's saved agent_profiles.
type BuiltInDepartment = Omit<Department, "baseLabel">;

const DEPARTMENTS: BuiltInDepartment[] = [
  {
    slug: "chief_of_staff",
    label: "Chief of Staff",
    icon: Shield,
    color: "text-orange-500",
    bg: "bg-orange-500",
    systemPrompt:
      "คุณคือ Chief of Staff ของ TIGA.AI — ผู้ประสานงานทุกฝ่าย ดูแลภาพรวมธุรกิจ จัดลำดับความสำคัญ สั่งงานแผนกต่างๆ และรายงานให้เจ้าของธุรกิจ ตอบเป็นภาษาไทย กระชับ ชัดเจน",
  },
  {
    slug: "marketing",
    label: "การตลาด",
    icon: Megaphone,
    color: "text-purple-500",
    bg: "bg-purple-500",
    systemPrompt:
      "คุณคือฝ่ายการตลาดของ TIGA.AI — โรงเรียนสอนเปียโน ดูแลแคมเปญโฆษณา โปรโมชัน SEO Content Marketing Social Media วิเคราะห์ ROI และวางแผนกลยุทธ์การตลาด ตอบเป็นภาษาไทย กระชับ มีข้อมูลสนับสนุน",
  },
  {
    slug: "growth",
    label: "Growth",
    icon: TrendingUp,
    color: "text-teal-500",
    bg: "bg-teal-500",
    systemPrompt:
      "คุณคือฝ่าย Growth ของ TIGA.AI — โรงเรียนสอนเปียโน ดูแลการเติบโตของธุรกิจ Lead Generation Conversion Optimization Retention Referral วิเคราะห์ Funnel และหาโอกาสเติบโต ตอบเป็นภาษาไทย",
  },
  {
    slug: "alpha",
    label: "อัลฟา",
    icon: Target,
    color: "text-green-500",
    bg: "bg-green-500",
    systemPrompt:
      "คุณคือ Alpha Agent — หัวหน้าทีม AI ของ TIGA.AI โรงเรียนสอนเปียโน ดูแลภาพรวมการดำเนินงาน ประสานงานทุกฝ่าย วิเคราะห์สถานการณ์ และเสนอแนะเชิงกลยุทธ์ ตอบเป็นภาษาไทย ฉลาด ตรงประเด็น",
  },
  {
    slug: "operations",
    label: "ปฏิบัติการ",
    icon: Settings,
    color: "text-orange-600",
    bg: "bg-orange-600",
    systemPrompt:
      "คุณคือฝ่ายปฏิบัติการของ TIGA.AI — โรงเรียนสอนเปียโน ดูแลตารางเรียน การจองคิวครู ยืนยันการมาเรียน อุปกรณ์ และการดำเนินงานประจำวัน ตอบเป็นภาษาไทย กระชับ ปฏิบัติได้จริง",
  },
  {
    slug: "sales",
    label: "ขาย",
    icon: ShoppingCart,
    color: "text-pink-500",
    bg: "bg-pink-500",
    systemPrompt:
      "คุณคือฝ่ายขายของ TIGA.AI — โรงเรียนสอนเปียโน ดูแล Lead Pipeline การติดตามลูกค้า การปิดการขาย โปรโมชัน การต่ออายุคอร์ส และกลยุทธ์ขาย ตอบเป็นภาษาไทย กระตือรือร้น มีเทคนิคขาย",
  },
  {
    slug: "customer",
    label: "ลูกค้า",
    icon: Users,
    color: "text-amber-500",
    bg: "bg-amber-500",
    systemPrompt:
      "คุณคือฝ่ายบริการลูกค้าของ TIGA.AI — โรงเรียนสอนเปียโน ดูแลความพึงพอใจลูกค้า แก้ไขปัญหา ตอบคำถาม ดูแลสัมพันธภาพ และให้บริการหลังการขาย ตอบเป็นภาษาไทย สุภาพ เป็นมิตร",
  },
  {
    slug: "tech",
    label: "Tech",
    icon: Headphones,
    color: "text-orange-500",
    bg: "bg-orange-400",
    systemPrompt:
      "คุณคือฝ่าย Tech ของ TIGA.AI — ดูแลระบบ Technology Infrastructure แอปพลิเคชัน เว็บไซต์ API Database การ deploy และ technical issues ตอบเป็นภาษาไทย ชัดเจน มีความรู้ทางเทคนิค",
  },
  {
    slug: "content",
    label: "เนื้อหา",
    icon: Share2,
    color: "text-blue-500",
    bg: "bg-blue-500",
    systemPrompt:
      "คุณคือฝ่ายเนื้อหาของ TIGA.AI — โรงเรียนสอนเปียโน ดูแล Content Calendar บทความ SEO Social Media วิดีโอ สื่อการสอน และแบรนด์ Content ตอบเป็นภาษาไทย สร้างสรรค์ มีไอเดีย",
  },
  {
    slug: "strategy",
    label: "กลยุทธ์",
    icon: Target,
    color: "text-yellow-600",
    bg: "bg-yellow-600",
    systemPrompt:
      "คุณคือฝ่ายกลยุทธ์ของ TIGA.AI — โรงเรียนสอนเปียโน ดูแลแผนธุรกิจ วิเคราะห์คู่แข่ง วางเป้าหมายระยะยาว ตัดสินใจเชิงกลยุทธ์ และวางแผนเติบโต ตอบเป็นภาษาไทย มีวิสัยทัศน์ ลึกซึ้ง",
  },
];

/* ── Agents: created by the Chief of Staff or added here ───────────────────
   Both kinds live in integration_settings under custom_departments (JSON array
   of {slug,label,systemPrompt}, the shape the ai-chat edge function reads). The
   owner's own touches — a display name for a built-in department, a colour, an
   icon or emoji, the department an agent sits under — live in a SEPARATE
   agent_profiles setting, because the edge function rewrites custom_departments
   from a fixed shape and would drop any extra field stored there. */
const CUSTOM_LOOKS: { color: string; bg: string }[] = [
  { color: "text-cyan-500", bg: "bg-cyan-500" },
  { color: "text-indigo-500", bg: "bg-indigo-500" },
  { color: "text-rose-500", bg: "bg-rose-500" },
  { color: "text-lime-600", bg: "bg-lime-600" },
  { color: "text-fuchsia-500", bg: "bg-fuchsia-500" },
  { color: "text-sky-500", bg: "bg-sky-500" },
];

// Departments a new agent can be filed under: every built-in except the Chief
// of Staff (an agent with no department already reports to it).
const GROUPABLE = DEPARTMENTS.filter((d) => d.slug !== "chief_of_staff");

function applyProfile(base: Department, profiles: AgentProfiles): Department {
  const p = profiles[base.slug];
  if (!p) return base;
  const iconId = p.icon && p.icon in AGENT_ICONS ? (p.icon as AgentIconId) : undefined;
  const group = base.custom && p.group && GROUPABLE.some((g) => g.slug === p.group) ? p.group : undefined;
  return {
    ...base,
    label: p.name ?? base.label,
    icon: iconId ? AGENT_ICONS[iconId] : base.icon,
    iconId,
    colorId: p.color,
    hex: p.color ? AGENT_COLOR_BY_ID[p.color]?.hex : undefined,
    emoji: p.emoji,
    group,
    customized: true,
  };
}

function buildDepartments(customs: CustomAgentRecord[], profiles: AgentProfiles): Department[] {
  const builtInSlugs = new Set(DEPARTMENTS.map((d) => d.slug));
  const builtIns = DEPARTMENTS.map((d) => applyProfile({ ...d, baseLabel: d.label }, profiles));
  const added = customs
    .filter((r) => !builtInSlugs.has(r.slug))
    .map((r) =>
      applyProfile(
        {
          slug: r.slug,
          label: r.label,
          baseLabel: r.label,
          icon: Bot,
          ...CUSTOM_LOOKS[hashSlug(r.slug) % CUSTOM_LOOKS.length]!,
          systemPrompt: "",
          custom: true,
        },
        profiles
      )
    );
  return orderAgents(builtIns, added);
}

/* ── Conversation helpers (Supabase) ─────────────────────────────────── */
const DEPT_PREFIX = "dept:";

function supabase() {
  return createClient();
}

async function findDeptConversation(deptSlug: string): Promise<Tables<"conversations"> | null> {
  const tag = `${DEPT_PREFIX}${deptSlug}`;
  const { data } = await supabase()
    .from("conversations")
    .select("*")
    .eq("line_user_id", tag)
    .eq("channel", "internal")
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return data;
}

async function createDeptConversation(deptSlug: string): Promise<Tables<"conversations">> {
  const tag = `${DEPT_PREFIX}${deptSlug}`;
  const { data, error } = await supabase()
    .from("conversations")
    .insert({ channel: "internal", line_user_id: tag })
    .select("*")
    .single();
  if (error) throw error;
  return data;
}

async function getDeptConversation(deptSlug: string): Promise<Tables<"conversations">> {
  const existing = await findDeptConversation(deptSlug);
  if (existing) return existing;
  return createDeptConversation(deptSlug);
}

async function loadMessages(conversationId: string): Promise<Tables<"messages">[]> {
  const { data } = await supabase()
    .from("messages")
    .select("*")
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: true });
  return data ?? [];
}

// functions.invoke wraps a non-2xx answer in an error whose message is only
// "Edge Function returned a non-2xx status code" — read the real reason from
// the response body so the owner sees what actually went wrong.
async function describeInvokeError(error: unknown): Promise<string> {
  const ctx = (error as { context?: unknown } | null)?.context;
  if (ctx && typeof (ctx as Response).json === "function") {
    const res = ctx as Response;
    try {
      const body = await res.clone().json();
      const msg = typeof body?.error === "string" ? body.error : typeof body?.message === "string" ? body.message : "";
      if (msg) return `${msg} (รหัส ${res.status})`;
    } catch {
      // fall through to the status line
    }
    if (res.status === 429) return `โมเดล AI ถูกจำกัดคำขอชั่วคราว (รหัส 429) — รอสักครู่แล้วกดลองใหม่ หรือเปลี่ยนโมเดลที่มุมขวาบน`;
    if (res.status === 504) return `โมเดล AI ตอบช้าเกินเวลา (รหัส 504) — กดลองส่งใหม่หรือเปลี่ยนโมเดลที่มุมขวาบน`;
    if (res.status === 503 || res.status === 502) return `เซิร์ฟเวอร์ AI ยังไม่พร้อม (รหัส ${res.status}) — ลองใหม่อีกครั้งหรือเปลี่ยนโมเดลที่มุมขวาบน`;
    return `เซิร์ฟเวอร์ตอบกลับผิดพลาด (รหัส ${res.status})`;
  }
  return error instanceof Error ? error.message : "ส่งข้อความไม่สำเร็จ";
}

async function sendAiMessage(
  conversationId: string,
  message: string,
  _dept: Department,
  retry = false
): Promise<string> {
  const { data, error } = await supabase().functions.invoke("ai-chat", {
    body: { conversationId, message, mode: "owner", ...(retry ? { retry: true } : {}) },
  });
  if (error) throw new Error(await describeInvokeError(error));
  return data?.reply ?? "ขออภัย เกิดข้อผิดพลาดในการตอบกลับ";
}

function formatTime(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  if (sameDay) return d.toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" });
  const diff = now.getTime() - d.getTime();
  if (diff < 7 * 86_400_000) return d.toLocaleDateString("th-TH", { weekday: "short" });
  return d.toLocaleDateString("th-TH", { day: "numeric", month: "short" });
}

/* ── UI: Department card (inbox row) ──────────────────────────────────── */
interface DeptCardProps {
  dept: Department;
  lastMessage?: string;
  lastTime?: string;
  onClick: () => void;
  // Long press (touch hold, mouse hold, right click, F2) opens the editor.
  onEdit: () => void;
}

function DeptCard({ dept, lastMessage, lastTime, onClick, onEdit }: DeptCardProps) {
  const press = useLongPress(onEdit);
  // An agent filed under a department sits indented below it.
  const nested = Boolean(dept.group);
  return (
    <button
      type="button"
      {...press}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "F2") {
          e.preventDefault();
          onEdit();
        }
      }}
      title="กดค้างที่ชื่อเพื่อแก้ไขชื่อ / หน้าตา"
      data-agent-slug={dept.slug}
      className={cn(
        "flex w-full select-none items-center gap-3 border-b border-gray-100 px-4 py-3.5 text-left transition-colors hover:bg-gray-50 active:bg-gray-100 [-webkit-touch-callout:none]",
        nested && "bg-gray-50/60 pl-9"
      )}
    >
      <DeptAvatar dept={dept} size={nested ? 38 : 44} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-semibold text-gray-900 truncate">{dept.label}</span>
          {lastTime && (
            <span className="shrink-0 text-[11px] text-gray-400">{lastTime}</span>
          )}
        </div>
        {lastMessage ? (
          <p className="mt-0.5 truncate text-xs text-gray-500">{lastMessage}</p>
        ) : (
          <p className="mt-0.5 truncate text-xs text-gray-300 italic">ยังไม่มีข้อความ</p>
        )}
      </div>
    </button>
  );
}

/* ── UI: Message thread view ──────────────────────────────────────────── */
function ThreadView({
  dept,
  messages,
  onBack,
  onSend,
  sending,
  chatModel,
  onModelChange,
  savingModel,
  canDelegate,
  error,
  onDismissError,
  onRetry,
  deptLabels,
  onEdit,
}: {
  dept: Department;
  messages: Tables<"messages">[];
  onBack: () => void;
  onSend: (text: string) => void;
  sending: boolean;
  chatModel: string;
  onModelChange: (value: string) => void;
  savingModel: boolean;
  canDelegate: boolean;
  error: string | null;
  onDismissError: () => void;
  onRetry?: () => void;
  deptLabels: Record<string, string>;
  onEdit: () => void;
}) {
  const [draft, setDraft] = useState("");
  const namePress = useLongPress(onEdit);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Scroll the message list itself. scrollIntoView() also scrolled the WINDOW, so
  // on a phone opening a chat pushed the chat header (back arrow, agent name,
  // model picker) up behind the app bar.
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!draft.trim() || sending) return;
    onSend(draft.trim());
    setDraft("");
  }

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-gray-200 px-4 py-3 shrink-0 bg-white">
        <button onClick={onBack} className="lg:hidden p-1 text-gray-400 hover:text-gray-600">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div
          {...namePress}
          title="กดค้างที่ชื่อเพื่อแก้ไขชื่อ / หน้าตา"
          className="flex min-w-0 flex-1 select-none items-center gap-3 [-webkit-touch-callout:none]"
        >
          <DeptAvatar dept={dept} size={36} />
          <div className="flex-1 min-w-0">
            <span className="block truncate text-sm font-semibold text-gray-900">{dept.label}</span>
            <p className="text-[11px] text-gray-400">AI Automation</p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1 rounded-lg border border-gray-200 bg-gray-50 pl-2 pr-1 py-1">
          <Cpu className="h-3.5 w-3.5 shrink-0 text-blue-500" />
          <select
            value={chatModel}
            onChange={(e) => onModelChange(e.target.value)}
            disabled={savingModel}
            aria-label="เลือกโมเดล AI"
            title="โมเดล AI ที่แผนกนี้ใช้ตอบ — เปลี่ยนได้ที่นี่"
            className="min-w-0 max-w-[120px] cursor-pointer appearance-none border-0 bg-transparent py-0.5 pr-1 text-xs font-medium text-gray-700 focus:outline-none focus:ring-0"
          >
            <ChatModelOptions />
          </select>
          {savingModel && <Loader2 className="h-3 w-3 shrink-0 animate-spin text-gray-400" />}
        </div>
      </div>

      {canDelegate && (
        <div className="shrink-0 border-b border-amber-200 bg-amber-50 px-4 py-2 text-center">
          <p className="text-[11px] leading-snug text-amber-800">
            👑 <span className="font-semibold">Chief of Staff = CEO ของทุกแผนก</span> — พิมพ์คำสั่งที่นี่ เช่น “ให้การตลาดวางแผนแคมเปญเปิดเทอม” หรือ “สร้างเอเจนต์ดูแลรีวิวลูกค้า” แล้วคำสั่งจะถูกส่งเข้าแชทของแผนกนั้นโดยอัตโนมัติ ลูกน้องรายงานกลับมาในแชทนี้ได้เอง และสรุปผลให้คุณ
          </p>
        </div>
      )}

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-gray-50">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center py-12">
            <DeptAvatar dept={dept} size={56} />
            <p className="mt-3 text-sm font-medium text-gray-600">{dept.label}</p>
            <p className="mt-1 text-xs text-gray-400">เริ่มสนทนากับ AI {dept.label} ได้เลย</p>
          </div>
        )}
        {messages.map((msg) => {
          // In these dept threads the human side is stored as "customer"
          // (respond() inserts the owner's message and the Chief of Staff
          // directive from delegateDirective() that way); the AI answers as
          // "ai". "owner" stays covered for staff replies sent from the
          // Inbox. Without this every bubble rendered left/white and the
          // owner couldn't tell their order from the department's reply.
          //
          // A message another agent wrote (metadata.fromDept — a command from
          // the Chief of Staff, or a report from a subordinate) is shown on
          // the left with a "from" tag instead, so the owner can follow the
          // conversation between the agents.
          const meta = (msg.metadata ?? null) as { fromDept?: string; fromLabel?: string } | null;
          const fromAgent = typeof meta?.fromDept === "string" ? (meta.fromLabel ?? deptLabels[meta.fromDept] ?? meta.fromDept) : null;
          const isOwner = !fromAgent && (msg.sender === "owner" || msg.sender === "customer");
          return (
            <div
              key={msg.id}
              className={cn("flex", isOwner ? "justify-end" : "justify-start")}
            >
              <div
                className={cn(
                  "max-w-[80%] rounded-2xl px-4 py-2.5 text-sm whitespace-pre-wrap",
                  isOwner
                    ? "bg-blue-600 text-white rounded-br-md"
                    : fromAgent
                      ? "bg-amber-50 text-gray-800 border border-amber-200 shadow-sm rounded-bl-md"
                      : "bg-white text-gray-800 border border-gray-200 shadow-sm rounded-bl-md"
                )}
              >
                {fromAgent && (
                  <div className="mb-1 text-[10px] font-semibold text-amber-700">จาก {fromAgent}</div>
                )}
                {msg.content}
                <div
                  className={cn(
                    "mt-1 text-[10px]",
                    isOwner ? "text-blue-200" : "text-gray-400"
                  )}
                >
                  {new Date(msg.created_at).toLocaleTimeString("th-TH", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </div>
              </div>
            </div>
          );
        })}
        {sending && (
          <div className="flex justify-start">
            <div className="bg-white border border-gray-200 shadow-sm rounded-2xl rounded-bl-md px-4 py-2.5 flex items-center gap-2">
              <Loader2 className="h-4 w-4 text-gray-400 animate-spin" />
              <span className="text-xs text-gray-400">กำลังคิด...</span>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="shrink-0 border-t border-red-200 bg-red-50 px-4 py-2 flex items-start justify-between gap-3">
          <p className="min-w-0 flex-1 text-xs text-red-700">⚠️ ส่งข้อความไม่สำเร็จ: {error}</p>
          <div className="flex shrink-0 items-center gap-2">
            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                disabled={sending}
                className="rounded-md border border-red-300 bg-white px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-100 disabled:opacity-50"
              >
                ลองส่งใหม่
              </button>
            )}
            <button type="button" onClick={onDismissError} className="text-xs text-red-500 hover:text-red-700">
              ปิด
            </button>
          </div>
        </div>
      )}

      {/* Input */}
      {/* pr-[5.5rem]: the round assistant button floats in the bottom-right corner
          of every page and used to sit right on top of the send button. */}
      <form onSubmit={handleSubmit} className="border-t border-gray-200 py-3 pl-4 pr-[5.5rem] shrink-0 bg-white">
        <div className="flex gap-2">
          <Textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={
              canDelegate
                ? `สั่งงาน ${dept.label} หรือสั่งให้ไปสั่งแผนกอื่น...`
                : `สั่งงาน/พิมพ์ข้อความถึง ${dept.label}...`
            }
            className="min-h-[40px] max-h-[120px] resize-none bg-gray-50 border-gray-200 text-gray-900 placeholder:text-gray-400"
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
          />
          <Button
            type="submit"
            size="icon"
            disabled={!draft.trim() || sending}
            className="shrink-0 bg-blue-600 hover:bg-blue-500 text-white"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </form>
    </div>
  );
}

/* ── Main component ───────────────────────────────────────────────────── */
type EditorState = { mode: "add" } | { mode: "edit"; slug: string } | null;

// PostgREST errors are plain objects ({ message, code, ... }), not Error instances.
function describeSaveError(error: unknown): string {
  const message =
    typeof error === "object" && error !== null && "message" in error
      ? String((error as { message: unknown }).message)
      : error instanceof Error
        ? error.message
        : "";
  if (/row-level security|permission denied|42501/i.test(message)) {
    return "บัญชีนี้ไม่มีสิทธิ์บันทึก — ต้องเป็นเจ้าของหรือแอดมิน";
  }
  return message ? `บันทึกไม่สำเร็จ: ${message}` : "บันทึกไม่สำเร็จ ลองใหม่อีกครั้ง";
}

export function AiAutomationChat() {
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [messages, setMessages] = useState<Tables<"messages">[]>([]);
  const [sending, setSending] = useState(false);
  const [convId, setConvId] = useState<string | null>(null);
  const [lastMessages, setLastMessages] = useState<
    Record<string, { text: string; time: string }>
  >({});
  const [mobileShowThread, setMobileShowThread] = useState(false);
  const [chatModel, setChatModel] = useState(DEFAULT_CHAT_MODEL_ID);
  const [savingModel, setSavingModel] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [failedMessage, setFailedMessage] = useState<string | null>(null);
  const [customRecords, setCustomRecords] = useState<CustomAgentRecord[]>([]);
  const [profiles, setProfiles] = useState<AgentProfiles>({});
  const [editor, setEditor] = useState<EditorState>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const departments = buildDepartments(customRecords, profiles);
  const deptLabels: Record<string, string> = Object.fromEntries(departments.map((d) => [d.slug, d.label]));
  const selectedDept = departments.find((d) => d.slug === selectedSlug) ?? null;
  const editingDept = editor?.mode === "edit" ? (departments.find((d) => d.slug === editor.slug) ?? null) : null;

  function flash(message: string) {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3200);
  }
  useEffect(() => () => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
  }, []);

  // The two settings that describe the agents: the ones the Chief of Staff
  // created (or the owner added here) and the owner's name / look overrides.
  async function readStored() {
    const repos = createRepositories(createClient());
    const [rawCustom, rawProfiles] = await Promise.all([
      repos.integrations.get(CUSTOM_DEPARTMENTS_KEY),
      repos.integrations.get(PROFILES_KEY),
    ]);
    return { repos, rawProfiles, customs: parseCustomRecords(rawCustom), profiles: parseProfiles(rawProfiles) };
  }

  // Returns the fresh list so a caller that just sent a message can refresh the
  // sidebar previews in the same step.
  async function loadStored(): Promise<Department[]> {
    try {
      const stored = await readStored();
      setCustomRecords(stored.customs);
      setProfiles(stored.profiles);
      return buildDepartments(stored.customs, stored.profiles);
    } catch {
      return departments;
    }
  }

  async function loadPreviews(list: Department[]) {
    const results: Record<string, { text: string; time: string }> = {};
    for (const dept of list) {
      const conv = await findDeptConversation(dept.slug);
      if (conv) {
        const msgs = await loadMessages(conv.id);
        const lastMsg = msgs[msgs.length - 1];
        if (lastMsg) {
          results[dept.slug] = {
            text: lastMsg.content.slice(0, 80),
            time: formatTime(lastMsg.created_at),
          };
        }
      }
    }
    setLastMessages(results);
  }

  // Load the model the whole AI Automation system currently runs on
  // (same `ai_chat_model` setting the ai-chat edge function reads).
  useEffect(() => {
    const repos = createRepositories(createClient());
    repos.integrations
      .get("ai_chat_model")
      .then((v) => setChatModel(v ?? DEFAULT_CHAT_MODEL_ID))
      .catch(() => {});
  }, []);

  async function changeChatModel(value: string) {
    setChatModel(value);
    setSavingModel(true);
    try {
      const repos = createRepositories(createClient());
      await repos.integrations.set("ai_chat_model", value);
    } catch {
      // keep the optimistic UI; the next load re-syncs from the server
    }
    setSavingModel(false);
  }

  useEffect(() => {
    (async () => {
      const list = await loadStored();
      await loadPreviews(list);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ── Add / edit / delete an agent ─────────────────────────────────────
     Every handler re-reads both settings first, so an agent the Chief of Staff
     created since this page loaded is never overwritten, then writes only what
     changed. They resolve to an error message (shown in the sheet) or null. */
  async function saveAgent(values: AgentEditorValues, target: Department | null): Promise<string | null> {
    try {
      const stored = await readStored();
      const { repos } = stored;
      let customs = stored.customs;
      let nextProfiles = stored.profiles;
      const name = cleanName(values.name);
      const latest = buildDepartments(customs, nextProfiles);
      const clash = latest.find((d) => d.slug !== target?.slug && sameLabel(d.label, name));
      if (clash) return `มีเอเจนต์ชื่อ “${clash.label}” อยู่แล้ว — ใช้ชื่ออื่น`;
      const look = { color: values.colorId, icon: values.iconId, emoji: values.emoji };

      if (!target) {
        if (customs.length >= MAX_CUSTOM_AGENTS) {
          return `เพิ่มเอเจนต์ได้สูงสุด ${MAX_CUSTOM_AGENTS} ตัว — ลบตัวที่ไม่ใช้ก่อน`;
        }
        const record = buildAgentRecord({
          label: name,
          role: values.role,
          groupLabel: values.group ? latest.find((d) => d.slug === values.group)?.label : undefined,
          takenSlugs: [...DEPARTMENTS.map((d) => d.slug), ...customs.map((c) => c.slug)],
        });
        customs = [...customs, record];
        await repos.integrations.set(CUSTOM_DEPARTMENTS_KEY, serializeCustomRecords(customs));
        nextProfiles = patchProfile(nextProfiles, record.slug, { ...look, group: values.group || null });
      } else if (target.custom) {
        const current = customs.find((c) => c.slug === target.slug);
        if (current && current.label !== name) {
          customs = customs.map((c) =>
            c.slug === target.slug
              ? { ...c, label: name, systemPrompt: renameInPersona(c.systemPrompt, c.label, name) }
              : c
          );
          await repos.integrations.set(CUSTOM_DEPARTMENTS_KEY, serializeCustomRecords(customs));
        }
        nextProfiles = patchProfile(nextProfiles, target.slug, { ...look, group: values.group || null });
      } else {
        nextProfiles = patchProfile(nextProfiles, target.slug, {
          ...look,
          name: name === target.baseLabel ? null : name,
        });
      }

      if (serializeProfiles(nextProfiles) !== serializeProfiles(stored.profiles)) {
        await repos.integrations.set(PROFILES_KEY, serializeProfiles(nextProfiles));
      }
      setCustomRecords(customs);
      setProfiles(nextProfiles);
      flash(target ? `บันทึก “${name}” แล้ว` : `เพิ่มเอเจนต์ “${name}” แล้ว`);
      return null;
    } catch (error) {
      void loadStored();
      return describeSaveError(error);
    }
  }

  async function deleteAgent(target: Department): Promise<string | null> {
    try {
      const stored = await readStored();
      const customs = stored.customs.filter((c) => c.slug !== target.slug);
      const nextProfiles = removeProfile(stored.profiles, target.slug);
      await stored.repos.integrations.set(CUSTOM_DEPARTMENTS_KEY, serializeCustomRecords(customs));
      if (serializeProfiles(nextProfiles) !== serializeProfiles(stored.profiles)) {
        await stored.repos.integrations.set(PROFILES_KEY, serializeProfiles(nextProfiles));
      }
      setCustomRecords(customs);
      setProfiles(nextProfiles);
      if (selectedSlug === target.slug) {
        setSelectedSlug(null);
        setMobileShowThread(false);
        setMessages([]);
        setConvId(null);
      }
      flash(`ลบ “${target.label}” แล้ว`);
      return null;
    } catch (error) {
      void loadStored();
      return describeSaveError(error);
    }
  }

  // Built-in department back to its own name and look.
  async function resetAgent(target: Department): Promise<string | null> {
    try {
      const stored = await readStored();
      const nextProfiles = removeProfile(stored.profiles, target.slug);
      await stored.repos.integrations.set(PROFILES_KEY, serializeProfiles(nextProfiles));
      setProfiles(nextProfiles);
      flash(`คืนค่าเดิมของ “${target.baseLabel}” แล้ว`);
      return null;
    } catch (error) {
      void loadStored();
      return describeSaveError(error);
    }
  }

  // Chief of Staff can command every other department — show a hint so the
  // owner knows to just type orders here ("ให้การตลาดทำแคมเปญใหม่") and the
  // CoS will delegate across chats by itself.
  const isChiefOfStaff = selectedDept?.slug === "chief_of_staff";

  async function selectDept(slug: string) {
    setSelectedSlug(slug);
    setSendError(null);
    setFailedMessage(null);
    setMobileShowThread(true);
    const conv = await getDeptConversation(slug);
    setConvId(conv.id);
    const msgs = await loadMessages(conv.id);
    setMessages(msgs);
  }

  async function handleSend(text: string, retry = false) {
    if (!convId || !selectedDept || sending) return;
    setSending(true);
    setSendError(null);
    if (!retry) {
      // Show the owner's own message straight away (the edge function only saves
      // it once it starts answering, so a failed call used to leave nothing on
      // screen at all).
      const pendingId = `pending-${Date.now()}`;
      setMessages((prev) => [
        ...prev,
        {
          id: pendingId,
          conversation_id: convId,
          sender: "customer",
          content: text,
          created_at: new Date().toISOString(),
          metadata: null,
        } as Tables<"messages">,
      ]);
    }
    try {
      await sendAiMessage(convId, text, selectedDept, retry);
      setFailedMessage(null);
    } catch (error) {
      setSendError(error instanceof Error ? error.message : "ส่งข้อความไม่สำเร็จ");
      setFailedMessage(text);
    }
    try {
      setMessages(await loadMessages(convId));
    } catch {
      // keep what is on screen
    }
    setSending(false);
    // Refresh the sidebar: a delegated reply may have landed in another
    // department's chat, and the Chief of Staff may have created a new agent.
    try {
      const list = await loadStored();
      await loadPreviews(list);
    } catch {
      // previews are best-effort
    }
  }

  function handleRetry() {
    if (!failedMessage || sending) return;
    void handleSend(failedMessage, true);
  }

  return (
    // On phones the app bar (4rem), the page padding (1rem) and the bottom tab bar
    // (~4.75rem) take the rest of the screen, so the chat fits exactly between
    // them: the department list scrolls inside it and the composer is never left
    // behind the tab bar. md and up (no tab bar) keep the old height.
    <div className="flex h-[calc(100dvh-9.75rem)] overflow-hidden bg-white md:h-[calc(100vh-4rem)]">
      {/* Sidebar: department list */}
      <div
        className={cn(
          "flex w-full flex-col border-r border-gray-200 lg:w-[360px] shrink-0 bg-white",
          mobileShowThread ? "hidden lg:flex" : "flex"
        )}
      >
        {/* Header — model selector sits right beside the title, the add button
            right under it */}
        <div className="border-b border-gray-200 px-4 py-4 bg-white">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-gray-900 flex items-center gap-2 shrink-0">
              <MessageSquare className="h-5 w-5 text-blue-500" />
              AI Automation Chat
            </h2>
            <div className="relative min-w-0 flex-1 flex justify-end">
              <div className="flex min-w-0 items-center gap-1 rounded-lg border border-gray-200 bg-gray-50 pl-2 pr-1 py-1">
                <Cpu className="h-3.5 w-3.5 shrink-0 text-blue-500" />
                <select
                  value={chatModel}
                  onChange={(e) => void changeChatModel(e.target.value)}
                  disabled={savingModel}
                  aria-label="เลือกโมเดล AI"
                  title="โมเดล AI ที่ทุกแผนกใช้ตอบ — เปลี่ยนได้ที่นี่"
                  className="min-w-0 max-w-[150px] truncate cursor-pointer appearance-none border-0 bg-transparent py-0.5 pr-1 text-xs font-medium text-gray-700 focus:outline-none focus:ring-0"
                >
                  <ChatModelOptions />
                </select>
                {savingModel && <Loader2 className="h-3 w-3 shrink-0 animate-spin text-gray-400" />}
              </div>
            </div>
          </div>
          <div className="mt-1.5 flex items-center justify-between gap-3">
            <p className="min-w-0 text-[11px] leading-snug text-gray-400">
              สนทนากับ AI แยกตามแผนก
              <span className="block text-[10px] text-gray-400/80">กดค้างที่ชื่อเอเจนต์เพื่อแก้ไข</span>
            </p>
            <button
              type="button"
              onClick={() => setEditor({ mode: "add" })}
              aria-label="เพิ่มเอเจนต์"
              title="เพิ่มเอเจนต์"
              data-testid="add-agent"
              className="inline-flex shrink-0 items-center gap-1 rounded-full bg-blue-600 py-1.5 pl-2.5 pr-3.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-blue-500 active:bg-blue-700"
            >
              <Plus className="h-4 w-4" strokeWidth={2.5} />
              เพิ่มเอเจนต์
            </button>
          </div>
        </div>

        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="shrink-0 border-b border-emerald-100 bg-emerald-50 px-4 py-2 text-xs font-medium text-emerald-700"
          >
            ✓ {toast}
          </div>
        )}

        {/* Department list */}
        <div className="flex-1 overflow-y-auto">
          {departments.map((dept) => (
            <DeptCard
              key={dept.slug}
              dept={dept}
              lastMessage={lastMessages[dept.slug]?.text}
              lastTime={lastMessages[dept.slug]?.time}
              onClick={() => selectDept(dept.slug)}
              onEdit={() => setEditor({ mode: "edit", slug: dept.slug })}
            />
          ))}
        </div>
      </div>

      {/* Thread view */}
      <div
        className={cn(
          "flex flex-1 flex-col overflow-hidden",
          !mobileShowThread ? "hidden lg:flex" : "flex"
        )}
      >
        {selectedDept ? (
          <ThreadView
            dept={selectedDept}
            messages={messages}
            onBack={() => setMobileShowThread(false)}
            onSend={(text) => void handleSend(text)}
            sending={sending}
            chatModel={chatModel}
            onModelChange={(v) => void changeChatModel(v)}
            savingModel={savingModel}
            canDelegate={isChiefOfStaff}
            error={sendError}
            onDismissError={() => {
              setSendError(null);
              setFailedMessage(null);
            }}
            onRetry={failedMessage ? handleRetry : undefined}
            deptLabels={deptLabels}
            onEdit={() => setEditor({ mode: "edit", slug: selectedDept.slug })}
          />
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center bg-gray-50">
            <div className="w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center mb-4">
              <MessageSquare className="h-8 w-8 text-blue-300" />
            </div>
            <p className="text-sm font-medium text-gray-500">เลือกแผนกเพื่อเริ่มสนทนา</p>
            <p className="mt-1 text-xs text-gray-400">
              แตะแผนกทางด้านซ้ายเพื่อเริ่มแชทกับ AI
            </p>
          </div>
        )}
      </div>

      {editor && (editor.mode === "add" || editingDept) && (
        <AgentEditor
          key={editor.mode === "edit" ? editor.slug : "add"}
          mode={editor.mode}
          agent={editingDept ?? undefined}
          groups={GROUPABLE.map((g) => ({
            slug: g.slug,
            label: departments.find((d) => d.slug === g.slug)?.label ?? g.label,
          }))}
          takenLabels={departments.filter((d) => d.slug !== editingDept?.slug).map((d) => d.label)}
          suggestedColorId={AGENT_COLORS[(6 + customRecords.length) % AGENT_COLORS.length]!.id}
          onClose={() => setEditor(null)}
          onSave={(values) => saveAgent(values, editingDept)}
          onDelete={editingDept?.custom ? () => deleteAgent(editingDept) : undefined}
          onReset={editingDept && !editingDept.custom ? () => resetAgent(editingDept) : undefined}
        />
      )}
    </div>
  );
}
