// The business's data domains (nodes) and the relations between them (edges).
// Plain data, split out of the page component so the layout can be tested against
// the real labels and edges.

export interface GraphNodeDef {
  id: string;
  label: { th: string; en: string };
  desc: { th: string; en: string };
  color: string;
  /** Tables counted for this domain (head-count, RLS-scoped). */
  tables: string[];
  /** Deep link into the app, when the domain has its own page. */
  page?: string;
}

export interface GraphEdgeDef {
  from: string;
  to: string;
  rel: { th: string; en: string };
}

export const HUB_ID = "snapshot";

// Neon palette: fully saturated, one hue family per domain (same families as
// before so the legend still reads the same) so it glows on both the white card
// (light mode) and the dark one.

export const NODES: GraphNodeDef[] = [
  {
    id: HUB_ID,
    label: { th: "ภาพรวมธุรกิจ", en: "Business Snapshot" },
    desc: { th: "จุดสรุปรวมตัวเลขหลัก ๆ ของธุรกิจในที่เดียว", en: "The single spot where the business's headline numbers roll up" },
    color: "#b26bff",
    tables: ["business_snapshot"],
    page: "/dashboard",
  },
  {
    id: "crm",
    label: { th: "ลูกค้า / CRM", en: "Customers & CRM" },
    desc: { th: "ข้อมูลลูกค้า นักเรียน และครู — หัวใจของทุกข้อมูลอื่น", en: "Students, customers and teachers — the spine every other dataset hangs off" },
    color: "#7a3cff",
    tables: ["customers", "teachers"],
    page: "/students",
  },
  {
    id: "sales",
    label: { th: "Pipeline การขาย", en: "Sales Pipeline" },
    desc: { th: "สถานะการขาย ประวัติการสนทนาปิดการขาย", en: "Deal stages and the conversation history behind each close" },
    color: "#4b5cff",
    tables: ["sales_status_history", "sales_chat_examples"],
    page: "/sales",
  },
  {
    id: "booking",
    label: { th: "การจอง / ปฏิทิน", en: "Bookings & Calendar" },
    desc: { th: "ตารางเรียน การจอง และปฏิทิน Google ที่เชื่อมไว้", en: "Lesson bookings plus the connected Google Calendars" },
    color: "#1e90ff",
    tables: ["bookings", "google_calendar_connections"],
    page: "/calendar",
  },
  {
    id: "course",
    label: { th: "คอร์ส / บทเรียน", en: "Courses & Lessons" },
    desc: { th: "คอร์สเรียนทั้งหมดของสตูดิโอ", en: "Every course the studio runs" },
    color: "#00e5ff",
    tables: ["courses"],
  },
  {
    id: "knowledge",
    label: { th: "คลังความรู้", en: "Knowledge Base" },
    desc: { th: "เอกสาร RAG บทความ และนโยบายที่ AI ใช้อ้างอิง", en: "The RAG documents, articles and policies the AI answers from" },
    color: "#ffc400",
    tables: ["knowledge_documents", "knowledge_chunks", "articles", "company_policies", "course_articles"],
    page: "/knowledge",
  },
  {
    id: "chat",
    label: { th: "บทสนทนา", en: "Conversations" },
    desc: { th: "แชท LINE/เว็บทั้งหมดพร้อมข้อความย่อย", en: "Every LINE/web thread and its messages" },
    color: "#ff2d9b",
    tables: ["conversations", "messages"],
    page: "/chat",
  },
  {
    id: "ai",
    label: { th: "เอเจนต์ & อัตโนมัติ", en: "AI Agents & Automation" },
    desc: { th: "กฎอัตโนมัติ รอบการทำงานของเอเจนต์ และบันทึกการใช้ AI", en: "Automation rules, agent workflow runs and the AI usage log" },
    color: "#e12bff",
    tables: ["automation_rules", "agent_workflow_runs", "agent_schedules", "ai_usage_log"],
    page: "/automation",
  },
  {
    id: "finance",
    label: { th: "การเงิน", en: "Finance" },
    desc: { th: "รายรับรายจ่าย ใบเสร็จ และการชำระเงิน", en: "Income, expenses, receipts and payments" },
    color: "#14ff7a",
    tables: ["transactions", "payments", "receipts"],
    page: "/accounting",
  },
  {
    id: "marketing",
    label: { th: "การตลาด / คอนเทนต์", en: "Marketing & Content" },
    desc: { th: "โพสต์โซเชียล ปฏิทินคอนเทนต์ และรูปที่สร้าง", en: "Social posts, the content calendar and generated images" },
    color: "#ff7a00",
    tables: ["social_posts", "social_accounts", "content_calendar", "generated_images"],
    page: "/marketing-dashboard",
  },
  {
    id: "strategy",
    label: { th: "กลยุทธ์ & คู่แข่ง", en: "Strategy & Intel" },
    desc: { th: "ห้องกลยุทธ์ การวิเคราะห์คู่แข่ง และเทรนด์โซเชียล", en: "Strategy sessions, competitor analyses and social trends" },
    color: "#ff2f56",
    tables: ["strategy_sessions", "competitor_analyses", "social_trend_manual_items"],
    page: "/strategy",
  },
  {
    id: "system",
    label: { th: "ระบบ & การแจ้งเตือน", en: "System & Alerts" },
    desc: { th: "เหตุการณ์ระบบ การแจ้งเตือน และ audit log", en: "System events, notifications and the audit trail" },
    color: "#b6ff00",
    tables: ["system_events", "notifications", "audit_log"],
    page: "/system-health",
  },
];

export const EDGES: GraphEdgeDef[] = [
  { from: "crm", to: "booking", rel: { th: "จองบทเรียน", en: "creates bookings" } },
  { from: "crm", to: "course", rel: { th: "ลงทะเบียนเรียน", en: "enrolled in" } },
  { from: "crm", to: "chat", rel: { th: "คุยกับ AI", en: "talks with the AI" } },
  { from: "crm", to: "sales", rel: { th: "อยู่ใน pipeline ขาย", en: "enters the pipeline" } },
  { from: "crm", to: "finance", rel: { th: "ชำระเงิน", en: "pays" } },
  { from: "crm", to: HUB_ID, rel: { th: "สรุปในภาพรวม", en: "summarized in snapshot" } },
  { from: "booking", to: "course", rel: { th: "จองเพื่อคอร์ส", en: "booking is for a course" } },
  { from: "booking", to: "finance", rel: { th: "เรียกเก็บเงิน", en: "billed" } },
  { from: "course", to: "knowledge", rel: { th: "สอนจากคลังความรู้", en: "taught from the knowledge base" } },
  { from: "knowledge", to: "chat", rel: { th: "อ้างอิงคำตอบ AI (RAG)", en: "grounds AI answers (RAG)" } },
  { from: "knowledge", to: "ai", rel: { th: "ป้อนเอเจนต์ AI", en: "feeds the AI agents" } },
  { from: "knowledge", to: "strategy", rel: { th: "สนับสนุนกลยุทธ์", en: "informs strategy" } },
  { from: "knowledge", to: "marketing", rel: { th: "ข้อความจากคลัง", en: "copy comes from the base" } },
  { from: "chat", to: "ai", rel: { th: "ให้ระบบอัตโนมัติดูแล", en: "handled by automation" } },
  { from: "chat", to: "sales", rel: { th: "คัดกรอง lead", en: "qualifies leads" } },
  { from: "ai", to: "system", rel: { th: "บันทึกการทำงาน/เหตุการณ์", en: "writes runs & events" } },
  { from: "marketing", to: "sales", rel: { th: "สร้าง lead", en: "generates leads" } },
  { from: "marketing", to: HUB_ID, rel: { th: "สรุปในภาพรวม", en: "summarized in snapshot" } },
  { from: "strategy", to: "marketing", rel: { th: "กำหนดแคมเปญ", en: "guides campaigns" } },
  { from: "strategy", to: "sales", rel: { th: "กำหนดกลยุทธ์ขาย", en: "sets sales plays" } },
  { from: "finance", to: HUB_ID, rel: { th: "สรุปในภาพรวม", en: "summarized in snapshot" } },
];

export const TABLE_LIST: string[] = [...new Set(NODES.flatMap((n) => n.tables))];
