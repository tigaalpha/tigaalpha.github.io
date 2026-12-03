import type { SupabaseClient } from "npm:@supabase/supabase-js@2";
import type { ToolDefinition, ToolCall } from "./ai-types.ts";
import { embed } from "./ai-provider.ts";
import * as calendar from "./calendar.ts";
import { requestApproval } from "./approvals.ts";
import { requireOwnerOrAdmin } from "./auth.ts";
import { chunkText } from "./text.ts";
import { INCOME_CATEGORIES, EXPENSE_CATEGORIES, PAYMENT_METHODS } from "./categories.ts";
import { sumTransactions } from "./business-metrics.ts";
import { createPayment, confirmPayment } from "./payments.ts";
import { createLessonSummary } from "./lesson-summary.ts";
import { push as linePush } from "./line.ts";
import { attributeReferral } from "./referrals.ts";
import { executeMarketingTool } from "./marketing-tools.ts";
import { CHIEF_OF_STAFF_SLUG } from "./departments.ts";

// ISO (UTC) → Bangkok local time for display in messages, e.g. "17:00".
function formatLessonTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat("th-TH", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Bangkok", hour12: false }).format(new Date(iso));
  } catch {
    return iso.slice(11, 16);
  }
}

const SALES_STATUSES = [
  "new_lead", "contacted", "qualified", "interested", "trial_booked", "trial_completed",
  "negotiating", "waiting_decision", "won", "lost", "renew_pending", "renewed",
];

// Renewal-opportunity exclusion set, same as courses.repository.ts's
// renewalOpportunities() and automation-engine-runner.ts's
// processCourseThresholdRule -- kept as a local copy here rather than a
// shared import since one is a frontend repository and the other an edge
// function, matching this project's established dual-file precedent.
const RENEWAL_ALREADY_HANDLED_STATUSES = ["renew_pending", "renewed", "lost"];

const KNOWLEDGE_SOURCE_TYPES = [
  "pricing", "promotion", "teachers", "policies", "faq", "school_info", "holiday", "internal_sop",
  "sales_script", "objection_handling", "rule", "example",
];

export const AI_TOOLS: ToolDefinition[] = [
  {
    name: "search_knowledge_base",
    description: "Search the school's knowledge base for pricing, promotions, teachers, policies, FAQ, school info, or holidays.",
    parameters: { type: "object", properties: { query: { type: "string" } }, required: ["query"] },
  },
  {
    name: "check_calendar_availability",
    description: "Find open lesson slots for a teacher between two ISO datetimes.",
    parameters: {
      type: "object",
      properties: {
        teacherId: { type: "string" },
        timeMin: { type: "string" },
        timeMax: { type: "string" },
        durationMinutes: { type: "number", default: 60 },
      },
      required: ["teacherId", "timeMin", "timeMax"],
    },
  },
  {
    name: "book_lesson",
    description: "Book a confirmed lesson for a customer, creating the calendar event. Works with an active course (numbered lesson) OR as a trial lesson when the customer has no course with remaining hours yet — both are valid bookings.",
    parameters: {
      type: "object",
      properties: {
        customerId: { type: "string" },
        teacherId: { type: "string" },
        startTime: { type: "string" },
        endTime: { type: "string" },
      },
      required: ["customerId", "teacherId", "startTime", "endTime"],
    },
  },
  {
    name: "reschedule_lesson",
    description: "Move an existing booking to a new time.",
    parameters: {
      type: "object",
      properties: { bookingId: { type: "string" }, newStart: { type: "string" }, newEnd: { type: "string" } },
      required: ["bookingId", "newStart", "newEnd"],
    },
  },
  {
    name: "cancel_lesson",
    description:
      "Request cancellation of an existing paid lesson. This does NOT cancel immediately — it submits the request for staff approval and the booking stays active until a staff member approves it. Tell the customer their cancellation request has been sent for review.",
    parameters: {
      type: "object",
      properties: { bookingId: { type: "string" }, reason: { type: "string", description: "Why the customer wants to cancel, if given." } },
      required: ["bookingId"],
    },
  },
  {
    name: "lookup_customer",
    description: "Look up a customer's CRM record by id or LINE user id.",
    parameters: { type: "object", properties: { customerId: { type: "string" }, lineUserId: { type: "string" } } },
  },
  {
    name: "create_customer",
    description:
      "Create a brand-new customer/lead record. Use when someone expresses interest in lessons (wants to book, buy a course, try a trial) but is not in the CRM yet — lookup_customer returns nothing, or this is clearly a first contact. Returns the new customer id, which you then pass to create_payment_link / book_lesson / update_customer_profile. Ask for at least a name (and phone if they'll share it) before calling.",
    parameters: {
      type: "object",
      properties: {
        name: { type: "string", description: "Customer's name — required." },
        phone: { type: "string", description: "Phone number, if shared." },
        lineUserId: { type: "string", description: "LINE user id when known (LINE conversations are usually bound automatically)." },
        leadSource: { type: "string", description: "How they found the school (e.g. Facebook, LINE, friend referral, walk-in)." },
        learningGoal: { type: "string" },
        age: { type: "number" },
        budget: { type: "string" },
        experienceLevel: { type: "string" },
        preferredSchedule: { type: "string" },
        notes: { type: "string" },
      },
      required: ["name"],
    },
  },
  {
    name: "list_teachers",
    description: "List active teachers with their id, name, and specialties — use this to resolve a teacher's name to their id before booking or saving a preferred teacher.",
    parameters: { type: "object", properties: {} },
  },
  {
    name: "update_customer_profile",
    description: "Update qualification fields collected during a sales conversation.",
    parameters: {
      type: "object",
      properties: {
        customerId: { type: "string" },
        age: { type: "number" },
        learningGoal: { type: "string" },
        budget: { type: "string" },
        experienceLevel: { type: "string" },
        preferredSchedule: { type: "string" },
        practiceFrequency: { type: "string", description: "How often the customer plans to practice (e.g. daily, few times a week, weekends only)." },
        preferredTeacherId: { type: "string", description: "Teacher id from list_teachers, if the customer names a preference." },
        parentName: { type: "string", description: "For a minor student, the parent/guardian's name." },
        parentPhone: { type: "string", description: "For a minor student, the parent/guardian's phone number." },
        leadSource: { type: "string", description: "How the customer found the school, if they mention it (e.g. Facebook, friend referral, walk-in)." },
        notes: { type: "string" },
      },
      required: ["customerId"],
    },
  },
  {
    name: "change_sales_status",
    description: "Move a customer to a new stage of the sales pipeline, with a short reason.",
    parameters: {
      type: "object",
      properties: {
        customerId: { type: "string" },
        status: {
          type: "string",
          enum: [
            "new_lead", "contacted", "qualified", "interested", "trial_booked",
            "trial_completed", "negotiating", "waiting_decision", "won", "lost",
            "renew_pending", "renewed",
          ],
        },
        note: { type: "string" },
      },
      required: ["customerId", "status"],
    },
  },
  {
    name: "flag_needs_review",
    description: "Escalate the current conversation to the owner.",
    parameters: {
      type: "object",
      properties: { conversationId: { type: "string" }, reason: { type: "string" } },
      required: ["conversationId", "reason"],
    },
  },
  {
    name: "create_payment_link",
    description:
      "Issue a bank-transfer payment: the customer transfers straight into the studio's bank account (the account details, amount, and reference code are in the result — relay them exactly) and the owner confirms the transfer after it arrives. Use when the customer agrees to buy a course, renew, or pay a remaining amount.",
    parameters: {
      type: "object",
      properties: {
        customerId: { type: "string", description: "Customer id — only needed in owner mode; customer chats are bound to the caller automatically." },
        amount: { type: "number", description: "Amount in THB — positive, at most 1,000,000." },
        courseId: { type: "string", description: "Course this payment covers, when known." },
        note: { type: "string", description: "Short note on what this payment is for (e.g. renewal, 40-hour package)." },
      },
      required: ["amount"],
    },
  },
  {
    name: "record_attendance_confirmation",
    description:
      "Record whether the student confirmed they will attend an upcoming lesson (the 24h-before LINE reminder asks this). status = confirmed or declined. Pass bookingId for a one-off lesson, or scheduleId for a weekly recurring slot. Call it the moment the customer answers — this updates the calendar and alerts the owner when they can't come.",
    parameters: {
      type: "object",
      properties: {
        bookingId: { type: "string", description: "The upcoming lesson's booking id." },
        scheduleId: { type: "string", description: "The weekly recurring slot's schedule id." },
        status: { type: "string", enum: ["confirmed", "declined"] },
      },
      required: ["status"],
    },
  },
  {
    name: "get_my_referral_code",
    description:
      "Get or create THIS customer's personal referral code (customer chats only — no id needed, the chat is bound to the caller). Returns the code and a ready-to-share Thai message. Use the moment a happy/enthusiastic customer mentions telling friends, asks about recommending the studio, or you want to equip them to spread the word.",
    parameters: { type: "object", properties: {} },
  },
  {
    name: "apply_referral_code",
    description:
      "Attribute the CURRENT customer to the referral code they arrived with (e.g. 'เพื่อนให้โค้ด TIGA-XXXX มา'). Call it as soon as the customer mentions any referral code — this credits their friend when the customer eventually pays. Never call it with the customer's own code.",
    parameters: {
      type: "object",
      properties: { referralCode: { type: "string", description: "The referral code the customer mentioned, e.g. TIGA-ABC123." } },
      required: ["referralCode"],
    },
  },
];

// Only ever offered to the model on the internal/owner channel (see
// chat-core.ts respond() — gated on boundCustomerId === null) — a customer
// on LINE/web must never see these regardless of what they type.
export const OWNER_TOOLS: ToolDefinition[] = [
  {
    name: "record_transaction",
    description:
      "Record an income or expense in the studio's accounting ledger, exactly as the owner describes it. Owner/admin only.",
    parameters: {
      type: "object",
      properties: {
        type: { type: "string", enum: ["income", "expense"] },
        category: {
          type: "string",
          description: `For income use one of: ${INCOME_CATEGORIES.join(", ")}. For expense use one of: ${EXPENSE_CATEGORIES.join(", ")}. Pick the closest match — never invent a new category.`,
          enum: [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES],
        },
        amount: { type: "number", description: "Positive amount in THB." },
        description: { type: "string", description: "Short note on what this transaction was for." },
        transactionDate: { type: "string", description: "ISO date (YYYY-MM-DD). Defaults to today if not given." },
        paymentMethod: { type: "string", enum: PAYMENT_METHODS },
        customerId: { type: "string", description: "If this payment is from/for a specific customer, their id." },
        courseId: { type: "string", description: "If this payment is for a specific course (e.g. a renewal), that course's id." },
      },
      required: ["type", "category", "amount"],
    },
  },
  {
    name: "save_knowledge",
    description:
      "Add a new Knowledge Base document, or update an existing one (pass documentId to overwrite its content) — this is how to teach the AI Chatbot new facts, rules, pricing, or sales scripts.",
    parameters: {
      type: "object",
      properties: {
        documentId: { type: "string", description: "Set only when updating an existing document." },
        title: { type: "string" },
        sourceType: { type: "string", enum: KNOWLEDGE_SOURCE_TYPES },
        content: { type: "string", description: "The full text to save — pricing, a rule, an FAQ answer, a sales script, etc." },
      },
      required: ["title", "sourceType", "content"],
    },
  },
  {
    name: "get_business_summary",
    description: "Get a snapshot of the business for today, this week, or this month: revenue, profit, lessons taught, new leads, and deals won in that window.",
    parameters: {
      type: "object",
      properties: { period: { type: "string", enum: ["today", "week", "month"], description: "today = calendar day so far, week = last 7 days, month = last 30 days." } },
      required: ["period"],
    },
  },
  {
    name: "list_customers_needing_attention",
    description:
      "List the customers the owner should look at right now: courses with 3 or fewer remaining hours, leads gone quiet 7+ days, trial lessons today/tomorrow, and bookings still awaiting confirmation. Same list as the Dashboard's 'ต้องทำวันนี้' card.",
    parameters: { type: "object", properties: {}, required: [] },
  },
  {
    name: "bulk_update_sales_status",
    description:
      "Request a sales-status change for several customers at once (e.g. mark a batch of stale leads as lost). This does NOT change anything immediately — it files a request for staff to review and approve, since a bulk change is harder to review after the fact than one customer at a time. Always tell the owner it's pending approval, not done.",
    parameters: {
      type: "object",
      properties: {
        customerIds: { type: "array", items: { type: "string" }, description: "Customer IDs to update (max 50 per request)." },
        toStatus: { type: "string", enum: SALES_STATUSES },
        note: { type: "string", description: "Why this bulk change is being requested." },
      },
      required: ["customerIds", "toStatus"],
    },
  },
  {
    name: "mark_payment_paid",
    description:
      "Owner/admin only: confirm that a bank transfer has actually arrived in the studio's account for a pending payment (check your banking app first!). Records the income in Accounting, moves the customer to won/renewed, and thanks the customer on LINE. Note: when a customer sends their transfer slip photo on LINE, the system auto-verifies it — this tool is for transfers the owner confirmed manually.",
    parameters: {
      type: "object",
      properties: {
        paymentId: { type: "string", description: "The payment's id (from create_payment_link)." },
        note: { type: "string", description: "Optional note for the accounting entry." },
      },
      required: ["paymentId"],
    },
  },
  {
    name: "record_lesson_summary",
    description:
      "Owner/staff only: turn rough notes about a completed lesson into a clean, parent-friendly summary + homework, save it, and send it to the student's parent on LINE automatically. Use right after a lesson ends.",
    parameters: {
      type: "object",
      properties: {
        bookingId: { type: "string", description: "The completed lesson's booking id." },
        notes: { type: "string", description: "Rough notes on what was practiced and how the student did (can be bullet points or a voice-note transcript)." },
      },
      required: ["bookingId", "notes"],
    },
  },
  {
    name: "create_referral_link",
    description:
      "Owner/staff only: generate a referral code for a satisfied customer so they can invite friends and earn a reward. Returns the code and a ready-to-share message. When a referred friend later pays, the system reminds the owner to grant the reward.",
    parameters: {
      type: "object",
      properties: {
        customerId: { type: "string", description: "The customer who will share the referral." },
      },
      required: ["customerId"],
    },
  },
  // ── Feature Connectors: ระยะที่ 3 — เชื่อมต่อทุกฟีเจอร์ผ่าน Chat ──
  {
    name: "list_students",
    description: "List all students/customers with their name, phone, sales status, course hours remaining, and last activity. Use when the owner asks to see all students, check who's active, or get an overview.",
    parameters: { type: "object", properties: {}, required: [] },
  },
  {
    name: "search_students",
    description: "Search students by name (partial match). Returns matching students with key details.",
    parameters: {
      type: "object",
      properties: {
        query: { type: "string", description: "Name to search (partial match, case-insensitive)." },
      },
      required: ["query"],
    },
  },
  {
    name: "create_student_from_chat",
    description:
      "Create a new student record with optional course and booking in one step. Use when the owner says things like 'สร้างนักเรียนใหม่ชื่อ...', 'เพิ่มลูกค้า...', 'จองให้...'. This creates the student, creates a course if hours are specified, and optionally books the first lesson.",
    parameters: {
      type: "object",
      properties: {
        name: { type: "string", description: "Student's name — required." },
        phone: { type: "string", description: "Phone number." },
        age: { type: "number", description: "Student's age." },
        learningGoal: { type: "string", description: "What they want to learn." },
        totalHours: { type: "number", description: "Number of course hours to purchase." },
        courseAmount: { type: "number", description: "Payment amount in THB for the course." },
        bookingStartTime: { type: "string", description: "ISO datetime for first lesson (optional)." },
        bookingEndTime: { type: "string", description: "ISO datetime for first lesson end (optional)." },
        teacherId: { type: "string", description: "Teacher id for booking (optional, use list_teachers to find)." },
        notes: { type: "string", description: "Any notes about the student." },
      },
      required: ["name"],
    },
  },
  {
    name: "get_student_detail",
    description: "Get detailed info about a specific student: profile, courses, bookings, payments, and attendance history.",
    parameters: {
      type: "object",
      properties: {
        customerId: { type: "string", description: "Student's customer id." },
        studentName: { type: "string", description: "Student's name (if id unknown, search first)." },
      },
    },
  },
  {
    name: "list_upcoming_lessons",
    description: "List all upcoming lessons/bookings for today, this week, or a specific date range. Shows student name, time, teacher, and status.",
    parameters: {
      type: "object",
      properties: {
        period: { type: "string", enum: ["today", "tomorrow", "week", "range"], description: "Time range to check." },
        startDate: { type: "string", description: "Start date (YYYY-MM-DD) for range period." },
        endDate: { type: "string", description: "End date (YYYY-MM-DD) for range period." },
      },
    },
  },
  {
    name: "generate_content",
    description:
      "Generate marketing content (TikTok script, caption, hook, carousel, etc.) via AI. The AI will create ready-to-use content in the specified language. Use when the owner asks to create content, write a script, make a post, etc.",
    parameters: {
      type: "object",
      properties: {
        contentType: {
          type: "string",
          enum: ["tiktok_script", "caption", "hook", "reels_script", "linkedin_post", "x_thread", "carousel", "content_calendar", "hashtag_strategy", "brand_profile", "voice_guide", "dm_script", "funnel_builder", "email_sequence", "blog_post"],
          description: "Type of content to generate."
        },
        topic: { type: "string", description: "Topic or subject for the content. If not specified, AI picks a relevant topic about TIGA/piano/music." },
        language: { type: "string", enum: ["th", "en", "zh"], description: "Language for the content (th=Thai, en=English, zh=Chinese)." },
        model: { type: "string", description: "AI model id from the system's model list (default gemini). Examples: gemini-flash, claude-opus, claude-haiku, deepseek-pro, glm53, minimax-m3, kimi-k3, qwen38, gpt6. Ids ending in -free (minimax-m3-free, nemotron-ultra-free, auto-free, deepseek-v3-free) cost nothing but must not be used for customer data." },
      },
      required: ["contentType"],
    },
  },
  {
    name: "generate_images",
    description:
      "Analyze a long article and generate cyberpunk-style images (landscape + portrait) for each scene. Use when the owner provides an article and wants images for video制作.",
    parameters: {
      type: "object",
      properties: {
        article: { type: "string", description: "The full article text to analyze and generate images from." },
        sceneCount: { type: "number", description: "Number of scenes to break the article into (2-10). Default 4." },
        model: { type: "string", description: "AI model id from the system's model list (default gemini). Examples: gemini-flash, claude-opus, claude-haiku, deepseek-pro, glm53, minimax-m3, kimi-k3, qwen38, gpt6. Ids ending in -free (minimax-m3-free, nemotron-ultra-free, auto-free, deepseek-v3-free) cost nothing but must not be used for customer data." },
      },
      required: ["article"],
    },
  },
  {
    name: "generate_voiceover",
    description:
      "Convert an article to speech (TTS) with a selected voice. Use when the owner wants to create a voice-over from text.",
    parameters: {
      type: "object",
      properties: {
        text: { type: "string", description: "The article/text to convert to speech." },
        voiceId: { type: "string", description: "Voice ID (e.g., th-TH-SomchaiMale, en-US-DavidNeural)." },
        gender: { type: "string", enum: ["male", "female"], description: "Gender of voice." },
        language: { type: "string", enum: ["th", "en", "zh", "ja", "ko", "vi", "de", "fr", "es", "pt", "it", "ru", "ar", "hi", "id", "ms"], description: "Language for the voice." },
      },
      required: ["text"],
    },
  },
  {
    name: "get_finance_summary",
    description: "Get a financial summary: revenue, expenses, profit for a period. More detailed than get_business_summary.",
    parameters: {
      type: "object",
      properties: {
        period: { type: "string", enum: ["today", "week", "month", "quarter", "year"], description: "Time period." },
        category: { type: "string", description: "Filter by specific category (optional)." },
      },
    },
  },
  {
    name: "list_pending_approvals",
    description: "List all pending approval requests (from AI actions, cancellations, etc.). Use when the owner wants to review what needs approval.",
    parameters: { type: "object", properties: {}, required: [] },
  },
];

const MARKETING_SKILL_TOOLS: ToolDefinition[] = [
  {
    name: "use_marketing_skill",
    description: "Use any of the 24 marketing skills (TikTok Script, Caption, Carousel, Hashtag, Cross-Platform, Content Calendar, DM Script, etc.). Call with the skill name and content topic.",
    parameters: {
      type: "object",
      properties: {
        skillName: { type: "string", description: "The skill to use, e.g. 'tiktok_script', 'caption_writer', 'hashtag_strategy', 'cross_platform', 'content_calendar', 'dm_script', 'carousel'" },
        topic: { type: "string", description: "The content topic or brief" },
        language: { type: "string", enum: ["th", "en", "zh"], description: "Language for the output" },
        model: { type: "string", description: "AI model to use (optional)" },
      },
      required: ["skillName", "topic"],
    },
  },
  {
    name: "get_daily_priorities",
    description: "Get the top 3 highest-value tasks to do today, ranked by business impact and difficulty. Returns prioritized list with reasons.",
    parameters: { type: "object", properties: {}, required: [] },
  },
  {
    name: "get_content_performance",
    description: "Check how past content is performing — which posts got the most engagement, saves, shares. Use to decide what to create next.",
    parameters: {
      type: "object",
      properties: {
        period: { type: "string", enum: ["week", "month", "quarter"], description: "Time period to analyze" },
      },
    },
  },
  {
    name: "schedule_post",
    description: "Schedule a content post for a specific date/time. Stores the post in Supabase for the Content Calendar.",
    parameters: {
      type: "object",
      properties: {
        title: { type: "string" },
        content: { type: "string" },
        platform: { type: "string", enum: ["tiktok", "instagram", "facebook", "youtube", "line", "all"], description: "Platform to post on" },
        scheduledDate: { type: "string", description: "ISO date string for when to post" },
      },
      required: ["title", "content", "platform", "scheduledDate"],
    },
  },
  {
    name: "get_trend_analysis",
    description: "Analyze current trends in piano/music education market. Use this when the owner wants to know what's trending or what content to ride.",
    parameters: { type: "object", properties: { topic: { type: "string", description: "Specific trend topic (optional)" } } },
  },
  {
    name: "create_video_package",
    description: "Create a complete video package: TikTok Script + Voice Over text + Scene descriptions for images. All-in-one content creation.",
    parameters: {
      type: "object",
      properties: {
        topic: { type: "string", description: "The video topic" },
        style: { type: "string", enum: ["educational", "entertaining", "inspiring", "urgent"], description: "Content style" },
        languages: { type: "array", items: { type: "string" }, description: "Languages to create in, e.g. ['th', 'en', 'zh']" },
      },
      required: ["topic"],
    },
  },
  {
    name: "repurpose_content",
    description: "Transform one piece of content into multiple platform formats: TikTok caption → Instagram carousel → Facebook post → LINE message.",
    parameters: {
      type: "object",
      properties: {
        originalContent: { type: "string", description: "The original content to repurpose" },
        platforms: { type: "array", items: { type: "string" }, description: "Target platforms, e.g. ['tiktok', 'instagram', 'facebook', 'line']" },
      },
      required: ["originalContent"],
    },
  },
  {
    name: "get_marketing_dashboard",
    description: "Get a marketing overview: content count, scheduled posts, recent performance, AI cost for marketing. Quick snapshot of marketing health.",
    parameters: { type: "object", properties: {}, required: [] },
  },
];

export const ALL_OWNER_TOOLS: ToolDefinition[] = [...OWNER_TOOLS, ...MARKETING_SKILL_TOOLS];

// Postgres error code for a violated EXCLUDE/UNIQUE constraint (see
// migration 0023_booking_race_conditions — the real, atomic double-booking
// guard). The old app-level "SELECT for conflicts, then INSERT" pattern was
// a TOCTOU race: two concurrent requests could each pass the check before
// either committed. The DB constraint can't be raced; catching its error
// code here is what turns that into a clean, user-facing "already booked".
const EXCLUSION_VIOLATION = "23P01";

function isExclusionViolation(error: unknown): boolean {
  return Boolean(error && typeof error === "object" && "code" in error && (error as { code?: string }).code === EXCLUSION_VIOLATION);
}

// Postgres error codes for the other common, real failure shapes a
// booking insert/update can hit -- translated to a plain message instead
// of the raw constraint text, which would otherwise reach the model's
// next turn as the tool result (see chat-core.ts) and risk a confusing
// or overly technical reply reaching a real customer.
const FOREIGN_KEY_VIOLATION = "23503";
const NOT_NULL_VIOLATION = "23502";

export function translateDbError(error: unknown): string {
  const code = error && typeof error === "object" && "code" in error ? (error as { code?: string }).code : undefined;
  if (code === FOREIGN_KEY_VIOLATION) return "ไม่พบครูหรือคอร์สที่ระบุ ตรวจสอบข้อมูลอีกครั้ง";
  if (code === NOT_NULL_VIOLATION) return "ข้อมูลที่จำเป็นสำหรับการจองขาดหายไป";
  return "บันทึกไม่สำเร็จ กรุณาลองใหม่อีกครั้ง";
}

/**
 * `boundCustomerId` is the customer actually tied to the conversation this
 * tool call came from (resolved server-side in chat-core.ts from the
 * conversation row) — null only for internal/owner-mode conversations,
 * where staff are deliberately commanding the AI on an arbitrary customer's
 * behalf. For every other channel (line/web/phone/walk_in), a customer is
 * talking to the AI about themselves only, so any `customerId`/`bookingId`
 * the model's tool-call arguments name is checked against this bound value
 * rather than trusted outright — otherwise a crafted message could get the
 * model to call these tools against a completely different customer's
 * record (a prompt-injection-to-database-write path).
 */
// delegate_to_department is delivered by the caller (chat-core.ts) via the
// `delegate` callback passed into executeTool — that keeps tools.ts free of
// an import cycle with chat-core (respond -> executeTool -> respond) while
// still letting the Chief of Staff command a target department's agent.
export interface ExecuteToolDeps {
  delegate?: (targetSlug: string, directive: string) => Promise<Record<string, unknown>>;
  // Chief of Staff only: create a new subordinate agent.
  createAgent?: (args: { label: string; slug?: string; role: string; instructions?: string }) => Promise<Record<string, unknown>>;
  // Departments only: talk upward to the Chief of Staff.
  messageChief?: (message: string) => Promise<Record<string, unknown>>;
}

export async function executeTool(
  call: ToolCall,
  db: SupabaseClient,
  boundCustomerId: string | null = null,
  callerId: string | null = null,
  deps: ExecuteToolDeps = {}
): Promise<unknown> {
  const args = call.arguments as Record<string, string | number | undefined>;

  switch (call.name) {
    case "search_knowledge_base": {
      const embedding = await embed(String(args.query ?? ""));
      const { data, error } = await db.rpc("match_knowledge_chunks", {
        query_embedding: embedding,
        match_count: 6,
        min_similarity: 0.65,
      });
      if (error) throw error;
      const context = (data ?? [])
        .map((m: { similarity: number; content: string }, i: number) => `[${i + 1}] (similarity ${m.similarity.toFixed(2)}) ${m.content}`)
        .join("\n\n");
      return { context };
    }

    case "list_teachers": {
      const { data, error } = await db.from("teachers").select("id, name, specialties").eq("active", true);
      if (error) throw error;
      return { teachers: data };
    }

    case "check_calendar_availability": {
      // Google Calendar events carry no teacher metadata, so filtering the
      // shared calendar by teacherId isn't possible there — any other
      // teacher's lesson would incorrectly block every teacher's slots.
      // bookings.teacher_id is the source of truth for per-teacher busy
      // time, so availability is computed from our own table instead.
      const { data: busyBookings, error } = await db
        .from("bookings")
        .select("start_time, end_time")
        .eq("teacher_id", args.teacherId)
        .neq("status", "cancelled")
        .lt("start_time", String(args.timeMax))
        .gt("end_time", String(args.timeMin));
      if (error) throw error;
      const busy = (busyBookings ?? []).map((b: { start_time: string; end_time: string }) => ({ start: b.start_time, end: b.end_time }));
      return {
        slots: calendar.computeAvailableSlots(busy, String(args.timeMin), String(args.timeMax), Number(args.durationMinutes ?? 60)),
      };
    }

    case "book_lesson": {
      const customerId = boundCustomerId ?? String(args.customerId ?? "");
      if (!customerId) throw new Error("customerId is required");

      const { data: customer, error: custErr } = await db.from("customers").select("*").eq("id", customerId).single();
      if (custErr || !customer) throw new Error("Customer not found");

      const { data: course, error: courseErr } = await db
        .from("courses")
        .select("*")
        .eq("customer_id", customerId)
        .gt("remaining_hour", 0)
        .order("started_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (courseErr) throw courseErr;

      // Trial lesson: a customer without an active course (or one whose
      // hours are all spent) can still get a trial slot booked — that's the
      // single highest-conversion step in the funnel, and before this change
      // the AI couldn't book it because book_lesson demanded an active
      // course. Trial bookings carry is_trial=true and skip the course-hour
      // accounting entirely (no lesson number, no remaining-hour decrement).
      const isTrial = !course;

      const { data: teacher, error: teacherErr } = await db.from("teachers").select("id, active").eq("id", args.teacherId).maybeSingle();
      if (teacherErr) throw teacherErr;
      if (!teacher) throw new Error("ไม่พบครูที่ระบุ — ใช้ list_teachers เพื่อดูรายชื่อครูที่มีอยู่");
      if (!teacher.active) throw new Error("ครูท่านนี้ไม่ได้อยู่ในสถานะทำงานอยู่ในขณะนี้ เลือกครูท่านอื่น");

      // Lesson number/title/color must reflect how many lessons are already
      // booked for this course, not course.current_hour — current_hour only
      // advances when a lesson is marked *completed* (apply_completed_booking
      // trigger), so booking lesson 2 before lesson 1 has happened would
      // otherwise read the same current_hour and mint a duplicate "1NAME"
      // title/type for both. (Skipped entirely for trial bookings — no
      // course, no lesson numbering.)
      let bookedCount = 0;
      if (!isTrial) {
        const { count, error: countErr } = await db
          .from("bookings")
          .select("id", { count: "exact", head: true })
          .eq("course_id", course.id)
          .neq("status", "cancelled");
        if (countErr) throw countErr;
        bookedCount = count ?? 0;
      }

      let lessonNumber: number | null = null;
      let lessonType: "normal" | "final" = "normal";
      let title: string;
      if (isTrial) {
        title = `ทดลอง${String(customer.name).trim().replace(/\s+/g, "").toUpperCase()}`;
      } else {
        lessonNumber = bookedCount + 1;
        lessonType = lessonNumber >= course.total_hours ? "final" : "normal";
        title = `${lessonNumber}${String(customer.name).trim().replace(/\s+/g, "").toUpperCase()}`;
      }

      // Insert before touching Google Calendar: the DB exclusion constraint
      // is the atomic conflict guard, so the booking must exist (or be
      // rejected) before any external side effect happens. If the calendar
      // call below fails, the booking still correctly exists with
      // google_event_id left null — calendar-sync flags those for retry —
      // rather than a calendar event existing with no booking behind it.
      const { data: booking, error: bookingErr } = await db
        .from("bookings")
        .insert({
          customer_id: customerId,
          course_id: isTrial ? null : course.id,
          teacher_id: args.teacherId,
          google_event_id: null,
          title,
          lesson_type: lessonType,
          is_trial: isTrial,
          status: "confirmed",
          start_time: args.startTime,
          end_time: args.endTime,
        })
        .select("*")
        .single();

      if (bookingErr) {
        if (isExclusionViolation(bookingErr)) {
          await db.from("notifications").insert({
            type: "conflict_booking",
            title: "AI attempted a conflicting booking",
            body: `${customer.name} wanted ${args.startTime}, but this teacher already has a lesson then.`,
            customer_id: customerId,
          });
          throw new Error("Teacher already booked in this time range");
        }
        throw new Error(translateDbError(bookingErr));
      }

      const event = await calendar.createEvent({
        title,
        startTime: String(args.startTime),
        endTime: String(args.endTime),
        lessonType,
      });
      const { data: withEvent } = await db.from("bookings").update({ google_event_id: event.id }).eq("id", booking.id).select("*").single();

      // Feature #4 (auto-booking): whenever the AI books a lesson for a
      // customer, the owner is told on LINE right away — bookings made by
      // the bot are real commitments of the owner's time, so they should
      // never happen silently.
      const { data: ownerRow } = await db.from("integration_settings").select("value").eq("key", "owner_line_user_id").maybeSingle();
      if (ownerRow?.value) {
        const startLabel = new Intl.DateTimeFormat("th-TH", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Bangkok", hour12: false }).format(new Date(String(args.startTime)));
        linePush(ownerRow.value, `🗓️ AI จองคาบใหม่: ${customer.name} (${isTrial ? "ทดลองเรียน" : `คาบ ${lessonNumber ?? "?"}`}) ${startLabel}`).catch(() => {});
      }

      return { booking: withEvent ?? booking, lessonNumber, lessonType, isTrial };
    }

    case "reschedule_lesson": {
      const { data: booking, error } = await db.from("bookings").select("*").eq("id", args.bookingId).single();
      if (error || !booking) throw new Error("Booking not found");
      if (boundCustomerId && booking.customer_id !== boundCustomerId) throw new Error("Not authorized to modify this booking");

      // DB update first — it goes through the exclusion constraint, so a
      // conflicting new time is rejected atomically before Google Calendar
      // is ever touched (previously the calendar event was moved first,
      // so a rejected reschedule left the calendar showing a time the DB
      // never actually accepted).
      const { data: updated, error: updateErr } = await db
        .from("bookings")
        .update({ start_time: args.newStart, end_time: args.newEnd, status: "rescheduled" })
        .eq("id", args.bookingId)
        .select("*")
        .single();

      if (updateErr) {
        if (isExclusionViolation(updateErr)) throw new Error("Teacher already booked in this time range");
        throw new Error(translateDbError(updateErr));
      }

      if (updated.google_event_id) {
        await calendar.updateEvent(updated.google_event_id, { startTime: String(args.newStart), endTime: String(args.newEnd) });
      }
      return updated;
    }

    case "cancel_lesson": {
      const { data: booking, error } = await db.from("bookings").select("*").eq("id", args.bookingId).single();
      if (error || !booking) throw new Error("Booking not found");
      if (boundCustomerId && booking.customer_id !== boundCustomerId) throw new Error("Not authorized to modify this booking");
      if (booking.status === "cancelled") throw new Error("This lesson is already cancelled");

      // Cancelling a paid lesson is exactly the kind of irreversible,
      // money-adjacent action the Owner Prompt already says never to do
      // without explicit confirmation — previously that was only a prompt
      // instruction, not an enforced rule. The AI can no longer cancel a
      // lesson directly; it files a request and a staff member must
      // approve it (see the approvals edge function for the actual
      // cancellation logic, which runs only on approval).
      const { id: approvalId } = await requestApproval(
        db,
        "cancel_paid_lesson",
        { bookingId: booking.id, title: booking.title, customerId: booking.customer_id, startTime: booking.start_time },
        String(args.reason ?? "No reason given")
      );
      return { pendingApproval: true, approvalId, message: "Cancellation request submitted for staff review — the lesson stays booked until approved." };
    }

    case "create_customer": {
      const name = String(args.name ?? "").trim();
      if (!name) throw new Error("name is required");
      const lineUserId = args.lineUserId ? String(args.lineUserId) : null;

      // If a customer with this LINE id already exists (e.g. auto-created
      // by line-webhook at first contact), return it instead of duplicating.
      if (lineUserId) {
        const { data: existing } = await db.from("customers").select("id, name").eq("line_user_id", lineUserId).maybeSingle();
        if (existing) return { customerId: existing.id, alreadyExisted: true };
      }

      const { data, error } = await db
        .from("customers")
        .insert({
          name,
          phone: args.phone ? String(args.phone) : null,
          line_user_id: lineUserId,
          lead_source: args.leadSource ? String(args.leadSource) : null,
          learning_goal: args.learningGoal ? String(args.learningGoal) : null,
          age: args.age ? Number(args.age) : null,
          budget: args.budget ? String(args.budget) : null,
          experience_level: args.experienceLevel ? String(args.experienceLevel) : null,
          preferred_schedule: args.preferredSchedule ? String(args.preferredSchedule) : null,
          notes: args.notes ? String(args.notes) : null,
        })
        .select("id, name, line_user_id")
        .single();
      if (error) throw new Error(translateDbError(error));

      await db.from("sales_status_history").insert({ customer_id: data.id, to_status: "new_lead", note: "สร้างโดย AI จากแชท" });
      return { customerId: data.id, name: data.name, created: true };
    }

    case "lookup_customer": {
      if (boundCustomerId) {
        const { data } = await db.from("customers").select("*").eq("id", boundCustomerId).maybeSingle();
        return data;
      }
      const query = db.from("customers").select("*");
      if (args.customerId) {
        const { data } = await query.eq("id", args.customerId).maybeSingle();
        return data;
      }
      if (args.lineUserId) {
        const { data } = await query.eq("line_user_id", args.lineUserId).maybeSingle();
        return data;
      }
      return null;
    }

    case "update_customer_profile": {
      const customerId = boundCustomerId ?? String(args.customerId ?? "");
      if (!customerId) throw new Error("customerId is required");

      const {
        learningGoal, experienceLevel, preferredSchedule, practiceFrequency, age, budget,
        preferredTeacherId, parentName, parentPhone, leadSource, notes,
      } = args as Record<string, string | number>;
      const patch: Record<string, unknown> = {};
      if (learningGoal) patch.learning_goal = learningGoal;
      if (experienceLevel) patch.experience_level = experienceLevel;
      if (preferredSchedule) patch.preferred_schedule = preferredSchedule;
      if (practiceFrequency) patch.practice_frequency = practiceFrequency;
      if (age) patch.age = Number(age);
      if (budget) patch.budget = budget;
      if (preferredTeacherId) patch.preferred_teacher_id = preferredTeacherId;
      if (parentName) patch.parent_name = parentName;
      if (parentPhone) patch.parent_phone = parentPhone;
      if (leadSource) patch.lead_source = leadSource;
      if (notes) patch.notes = notes;

      const { data, error } = await db.from("customers").update(patch).eq("id", customerId).select("*").single();
      if (error) throw error;
      return data;
    }

    case "change_sales_status": {
      const customerId = boundCustomerId ?? String(args.customerId ?? "");
      if (!customerId) throw new Error("customerId is required");

      const { data: customer, error: fetchErr } = await db.from("customers").select("sales_status").eq("id", customerId).single();
      if (fetchErr) throw fetchErr;

      // Atomic conditional update -- .eq("sales_status", ...) guards against
      // a concurrent manual UI change landing between the read above and
      // this write, which previously would've been silently overwritten
      // with a stale from_status recorded in history. Update first, then
      // only log history once the update genuinely matched a row, so a
      // lost race never leaves a phantom history entry for a transition
      // that never actually applied.
      const { data: updated, error: updateErr } = await db
        .from("customers")
        .update({ sales_status: args.status })
        .eq("id", customerId)
        .eq("sales_status", customer.sales_status)
        .select("id")
        .maybeSingle();
      if (updateErr) throw updateErr;
      if (!updated) throw new Error("สถานะลูกค้าเพิ่งถูกเปลี่ยนโดยคนอื่นก่อนหน้านี้เสี้ยววินาที กรุณาลองใหม่อีกครั้ง");

      await db.from("sales_status_history").insert({
        customer_id: customerId,
        from_status: customer.sales_status,
        to_status: args.status,
        note: args.note ?? null,
      });

      return { ok: true };
    }

    case "flag_needs_review": {
      await db.from("conversations").update({ needs_review: true }).eq("id", args.conversationId);
      await db.from("notifications").insert({ type: "ai_needs_review", title: "AI escalated a conversation", body: args.reason });
      return { ok: true };
    }

    case "create_payment_link": {
      const customerId = boundCustomerId ?? String(args.customerId ?? "");
      if (!customerId) throw new Error("customerId is required");
      const result = await createPayment(db, {
        customerId,
        amount: args.amount as number,
        courseId: args.courseId ? String(args.courseId) : null,
        note: args.note ? String(args.note) : null,
      });
      return result;
    }

    case "record_attendance_confirmation": {
      const status = String(args.status ?? "");
      if (status !== "confirmed" && status !== "declined") throw new Error("status must be confirmed or declined");
      const bookingId = args.bookingId ? String(args.bookingId) : null;
      const scheduleId = args.scheduleId ? String(args.scheduleId) : null;
      if (!bookingId && !scheduleId) throw new Error("bookingId or scheduleId is required");

      let lessonLabel = "";
      let lessonTime = "";
      let customerId: string | null = null;
      let googleEventId: string | null = null;

      if (bookingId) {
        const { data: booking, error } = await db
          .from("bookings")
          .select("id, customer_id, title, start_time, google_event_id")
          .eq("id", bookingId)
          .maybeSingle();
        if (error || !booking) throw new Error("ไม่พบการจองที่ระบุ");
        if (boundCustomerId && booking.customer_id !== boundCustomerId) throw new Error("ไม่สามารถยืนยันการจองของคนอื่นได้");
        customerId = booking.customer_id;
        lessonLabel = booking.title;
        lessonTime = formatLessonTime(booking.start_time);
        googleEventId = booking.google_event_id;
        const { error: upErr } = await db
          .from("bookings")
          .update({ attendance_status: status, attendance_confirmed_at: new Date().toISOString() })
          .eq("id", booking.id);
        if (upErr) throw upErr;
      } else {
        const { data: schedule, error } = await db
          .from("attendance_reminder_schedules")
          .select("id, customer_id, day_of_week, time_of_day")
          .eq("id", scheduleId)
          .maybeSingle();
        if (error || !schedule) throw new Error("ไม่พบตารางเรียนที่ระบุ");
        if (boundCustomerId && schedule.customer_id !== boundCustomerId) throw new Error("ไม่สามารถยืนยันการเรียนของคนอื่นได้");
        customerId = schedule.customer_id;
        lessonLabel = "คาบเรียนประจำ";
        lessonTime = schedule.time_of_day.slice(0, 5);
        const { error: upErr } = await db
          .from("attendance_reminder_schedules")
          .update({ attendance_status: status, attendance_confirmed_at: new Date().toISOString() })
          .eq("id", schedule.id);
        if (upErr) throw upErr;
      }

      // Mirror onto the Google Calendar event (best-effort — the calendar
      // may be disconnected; the DB row is the source of truth).
      if (googleEventId) {
        calendar.updateAttendanceInCalendar(googleEventId, status).catch(() => {});
      }

      if (status === "declined" && customerId) {
        await db.from("notifications").insert({
          type: "attendance_declined",
          title: "นักเรียนไม่มาเรียน",
          body: `${lessonLabel} (${lessonTime}) — นักเรียนแจ้งว่าไม่สามารถมาเรียนได้`,
          customer_id: customerId,
        });
        const { data: ownerRow } = await db.from("integration_settings").select("value").eq("key", "owner_line_user_id").maybeSingle();
        if (ownerRow?.value) {
          linePush(ownerRow.value, `⚠️ นักเรียนไม่มาเรียน: ${lessonLabel} (${lessonTime})`).catch(() => {});
        }
      }

      return { ok: true, lessonLabel, lessonTime, status };
    }

    case "get_my_referral_code": {
      // Customer-facing counterpart of create_referral_link (owner tool).
      // Customer chats are bound to the caller, so no id is accepted — an
      // owner commanding this on someone's behalf gets told to use
      // create_referral_link instead.
      if (!boundCustomerId) {
        throw new Error("Only available in a customer chat — in owner mode use create_referral_link with a customerId");
      }
      const { data: customer, error: custErr } = await db
        .from("customers")
        .select("id, name, referral_code")
        .eq("id", boundCustomerId)
        .maybeSingle();
      if (custErr || !customer) throw new Error("Customer not found");
      let code = (customer as { referral_code: string | null }).referral_code;
      if (!code) {
        code = "TIGA-" + Date.now().toString(36).toUpperCase().slice(-6) + Math.random().toString(36).slice(2, 5).toUpperCase();
        const { error: upErr } = await db.from("customers").update({ referral_code: code }).eq("id", boundCustomerId);
        if (upErr) throw upErr;
      }
      return {
        referralCode: code,
        shareMessage: `🎁 แนะนำเพื่อนมาเรียนเปียโนที่ Tiga Studio — ให้เพื่อนใช้โค้ด ${code} ตอนทักแชท แล้วเพื่อนจะได้ส่วนลดพิเศษ คุณก็ได้รับรางวัลเมื่อเพื่อนสมัครค่ะ`,
        // Friend-facing link: the published widget page reads ?ref= and
        // remembers the code, so one tap opens a chat that attributes itself.
        referralUrl: `https://tigaalpha.github.io/studio/widget-demo.html?ref=${code}`,
      };
    }

    case "apply_referral_code": {
      if (!boundCustomerId) throw new Error("Only available in a customer chat");
      const code = String(args.referralCode ?? "").trim();
      if (!code) throw new Error("referralCode is required");
      // attributeReferral is idempotent per (code, customer) and handles
      // self-referral rejection + owner notification server-side.
      return await attributeReferral(db, code, boundCustomerId, null, null);
    }

    case "mark_payment_paid": {
      if (!callerId) throw new Error("Not authorized: no caller identity for this action");
      await requireOwnerOrAdmin(db, callerId);
      const paymentId = String(args.paymentId ?? "");
      if (!paymentId) throw new Error("paymentId is required");
      const result = await confirmPayment(db, { paymentId, confirmedBy: callerId, note: args.note ? String(args.note) : null });
      return { ok: true, payment: result.payment, transaction: result.transaction };
    }

    case "record_lesson_summary": {
      if (!callerId) throw new Error("Not authorized: no caller identity for this action");
      await requireOwnerOrAdmin(db, callerId);
      const bookingId = String(args.bookingId ?? "");
      const notes = String(args.notes ?? "");
      if (!bookingId) throw new Error("bookingId is required");
      const result = await createLessonSummary(db, { bookingId, rawNotes: notes, createdBy: callerId });
      return { ok: true, lessonNoteId: result.id };
    }

    case "create_referral_link": {
      if (!callerId) throw new Error("Not authorized: no caller identity for this action");
      await requireOwnerOrAdmin(db, callerId);
      const customerId = String(args.customerId ?? "");
      if (!customerId) throw new Error("customerId is required");
      const { data: customer, error: custErr } = await db.from("customers").select("id, name, referral_code").eq("id", customerId).maybeSingle();
      if (custErr || !customer) throw new Error("ไม่พบลูกค้าที่ระบุ");
      let code = customer.referral_code;
      if (!code) {
        code = "TIGA" + Date.now().toString(36).toUpperCase().slice(-6) + Math.random().toString(36).slice(2, 5).toUpperCase();
        const { error: upErr } = await db.from("customers").update({ referral_code: code }).eq("id", customer.id);
        if (upErr) throw upErr;
        await db.from("referrals").insert({ referrer_customer_id: customer.id, referral_code: code });
      }
      await db.from("notifications").insert({
        type: "referral_created",
        title: "สร้างโค้ดรีเฟอรัลแล้ว",
        body: `${customer.name} — โค้ด ${code}`,
        customer_id: customer.id,
      });
      const shareMessage = `🎁 แนะนำเพื่อนมาเรียนที่ Tiga Studio รับส่วนลดพิเศษ! ให้เพื่อนใช้โค้ด ${code} ตอนทักแชท หรือส่งลิงก์นี้ให้เพื่อนกดเลย: https://tigaalpha.github.io/studio/widget-demo.html?ref=${code}`;
      // Codes are multi-use — one referrer can bring several friends; each
      // friend who pays triggers its own reward reminder (payments.ts).
      return { referralCode: code, shareMessage, referralUrl: `https://tigaalpha.github.io/studio/widget-demo.html?ref=${code}` };
    }

    case "record_transaction": {
      if (!callerId) throw new Error("Not authorized: no caller identity for this action");
      await requireOwnerOrAdmin(db, callerId);

      const type = String(args.type);
      if (type !== "income" && type !== "expense") throw new Error("type must be income or expense");

      // transactions.category is plain text (no DB constraint — the
      // Accounting UI only ever sends values from its own <select>), so
      // this is the only place a mismatched category from a model's
      // hallucinated tool-call argument gets caught before it silently
      // breaks the category breakdown on the Accounting page.
      const validCategories = type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
      const category = String(args.category ?? "");
      if (!validCategories.includes(category)) {
        throw new Error(`category must be one of: ${validCategories.join(", ")}`);
      }

      const amount = Number(args.amount);
      if (!Number.isFinite(amount) || amount <= 0) throw new Error("amount must be a positive number");

      const paymentMethod = args.paymentMethod ? String(args.paymentMethod) : null;
      if (paymentMethod && !PAYMENT_METHODS.includes(paymentMethod)) {
        throw new Error(`paymentMethod must be one of: ${PAYMENT_METHODS.join(", ")}`);
      }

      const { data, error } = await db
        .from("transactions")
        .insert({
          type,
          category,
          amount,
          description: args.description ? String(args.description) : null,
          transaction_date: args.transactionDate ? String(args.transactionDate) : new Date().toISOString().slice(0, 10),
          payment_method: paymentMethod,
          customer_id: args.customerId ? String(args.customerId) : null,
          course_id: args.courseId ? String(args.courseId) : null,
        })
        .select("*")
        .single();
      if (error) throw error;
      return { transaction: data };
    }

    case "save_knowledge": {
      const title = String(args.title ?? "");
      const sourceType = String(args.sourceType ?? "");
      const content = String(args.content ?? "");
      if (!title || !sourceType || !content) throw new Error("title, sourceType and content are required");

      let documentId = args.documentId ? String(args.documentId) : null;
      if (documentId) {
        const { error: updateErr } = await db
          .from("knowledge_documents")
          .update({ title, source_type: sourceType, raw_text: content })
          .eq("id", documentId);
        if (updateErr) throw updateErr;
        const { error: delErr } = await db.from("knowledge_chunks").delete().eq("document_id", documentId);
        if (delErr) throw delErr;
      } else {
        const { data, error: insertErr } = await db
          .from("knowledge_documents")
          .insert({ title, source_type: sourceType, raw_text: content, created_by: callerId })
          .select("id")
          .single();
        if (insertErr) throw insertErr;
        documentId = data.id;
      }

      const chunks = chunkText(content);
      const EMBED_BATCH_SIZE = 10;
      const embeddings: number[][] = [];
      for (let i = 0; i < chunks.length; i += EMBED_BATCH_SIZE) {
        const batch = chunks.slice(i, i + EMBED_BATCH_SIZE);
        embeddings.push(...(await Promise.all(batch.map((chunk) => embed(chunk)))));
      }
      const { error: chunkErr } = await db
        .from("knowledge_chunks")
        .insert(chunks.map((chunkContent, i) => ({ document_id: documentId, content: chunkContent, embedding: embeddings[i] })));
      if (chunkErr) throw chunkErr;

      return { ok: true, documentId };
    }

    case "get_business_summary": {
      const period = String(args.period ?? "today");
      const days = period === "today" ? 1 : period === "week" ? 7 : 30;
      let startISO: string;
      let startDateStr: string;
      if (period === "today") {
        // Bangkok day boundary (UTC+7, no DST) — using server-local midnight
        // made "วันนี้" wrong by 7 hours: between 00:00-06:59 Thai time the
        // summary silently included yesterday's bookings/transactions.
        const nowShifted = new Date(Date.now() + 7 * 60 * 60 * 1000);
        startDateStr = nowShifted.toISOString().slice(0, 10);
        const bkkMidnightShifted = new Date(nowShifted);
        bkkMidnightShifted.setUTCHours(0, 0, 0, 0);
        startISO = new Date(bkkMidnightShifted.getTime() - 7 * 60 * 60 * 1000).toISOString();
      } else {
        const start = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
        startISO = start.toISOString();
        startDateStr = startISO.slice(0, 10);
      }

      const [txResult, lessonsResult, leadsResult, wonResult] = await Promise.all([
        db.from("transactions").select("type, amount").gte("transaction_date", startDateStr),
        db.from("bookings").select("id", { count: "exact", head: true }).gte("start_time", startISO).neq("status", "cancelled"),
        db.from("customers").select("id", { count: "exact", head: true }).gte("created_at", startISO),
        db.from("sales_status_history").select("id", { count: "exact", head: true }).eq("to_status", "won").gte("created_at", startISO),
      ]);
      if (txResult.error) throw txResult.error;
      if (lessonsResult.error) throw lessonsResult.error;
      if (leadsResult.error) throw leadsResult.error;
      if (wonResult.error) throw wonResult.error;

      const { revenue, profit } = sumTransactions(txResult.data ?? []);
      return {
        period,
        revenue,
        profit,
        lessonsCount: lessonsResult.count ?? 0,
        newLeadsCount: leadsResult.count ?? 0,
        wonCount: wonResult.count ?? 0,
      };
    }

    case "list_customers_needing_attention": {
      const now = new Date();
      const todayStart = new Date(now);
      todayStart.setHours(0, 0, 0, 0);
      const dayAfterTomorrow = new Date(todayStart);
      dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 2);
      const inactiveCutoff = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();

      const [coursesResult, customersResult, bookingsInRangeResult, pendingResult] = await Promise.all([
        db.from("courses").select("id, remaining_hour, total_hours, customer_id, customers(name, sales_status)").gt("remaining_hour", 0).lte("remaining_hour", 3),
        db.from("customers").select("id, name, last_contact_at, created_at, sales_status").not("sales_status", "in", "(won,lost)"),
        db.from("bookings").select("id, title, start_time, customer_id").neq("status", "cancelled").gte("start_time", todayStart.toISOString()).lt("start_time", dayAfterTomorrow.toISOString()),
        db.from("bookings").select("id, title, start_time").eq("status", "pending").order("start_time", { ascending: true }).limit(5),
      ]);
      if (coursesResult.error) throw coursesResult.error;
      if (customersResult.error) throw customersResult.error;
      if (bookingsInRangeResult.error) throw bookingsInRangeResult.error;
      if (pendingResult.error) throw pendingResult.error;

      const renewals = (coursesResult.data ?? [])
        .filter((c) => {
          const customer = (c as { customers?: { sales_status?: string } | null }).customers;
          return !customer?.sales_status || !RENEWAL_ALREADY_HANDLED_STATUSES.includes(customer.sales_status);
        })
        .map((c) => ({
          customerId: c.customer_id,
          customerName: (c as { customers?: { name?: string } | null }).customers?.name ?? "-",
          remainingHour: c.remaining_hour,
          totalHours: c.total_hours,
        }))
        .sort((a, b) => a.remainingHour - b.remainingHour)
        .slice(0, 5);

      const inactiveLeads = (customersResult.data ?? [])
        .map((c) => ({ id: c.id, name: c.name, lastActivityAt: c.last_contact_at ?? c.created_at }))
        .filter((c) => c.lastActivityAt < inactiveCutoff)
        .sort((a, b) => (a.lastActivityAt < b.lastActivityAt ? -1 : 1))
        .slice(0, 5);

      const trialCustomerIds = new Set((customersResult.data ?? []).filter((c) => c.sales_status === "trial_booked").map((c) => c.id));
      const trials = (bookingsInRangeResult.data ?? [])
        .filter((b) => trialCustomerIds.has(b.customer_id))
        .map((b) => ({ bookingTitle: b.title, startTime: b.start_time, customerId: b.customer_id }))
        .slice(0, 5);

      const pendingBookings = (pendingResult.data ?? []).map((b) => ({ id: b.id, title: b.title, startTime: b.start_time }));

      return { renewals, inactiveLeads, trials, pendingBookings };
    }

    case "bulk_update_sales_status": {
      if (!callerId) throw new Error("Not authorized: no caller identity for this action");
      await requireOwnerOrAdmin(db, callerId);

      const rawIds = (call.arguments as Record<string, unknown>).customerIds;
      const customerIds = Array.isArray(rawIds) ? rawIds.map(String) : [];
      if (customerIds.length === 0) throw new Error("customerIds must be a non-empty array");
      if (customerIds.length > 50) throw new Error("Bulk update is limited to 50 customers at a time — narrow the request");

      const toStatus = String(args.toStatus ?? "");
      if (!SALES_STATUSES.includes(toStatus)) throw new Error(`toStatus must be one of: ${SALES_STATUSES.join(", ")}`);

      const note = args.note ? String(args.note) : "Bulk status change requested by owner via AI";
      const { id: approvalId } = await requestApproval(db, "bulk_sales_status_change", { customerIds, toStatus }, note);
      return {
        pendingApproval: true,
        approvalId,
        count: customerIds.length,
        message: `ส่งคำขอเปลี่ยนสถานะลูกค้า ${customerIds.length} คนเป็น "${toStatus}" ให้ตรวจสอบก่อนแล้ว — ยังไม่มีผลจนกว่าจะมีคนอนุมัติ`,
      };
    }

    // ── Feature Connectors: ระยะที่ 3 — เชื่อมต่อทุกฟีเจอร์ผ่าน Chat ──

    case "list_students": {
      const { data: students, error: sErr } = await db
        .from("customers")
        .select("id, name, phone, sales_status, age, notes, created_at")
        .order("created_at", { ascending: false })
        .limit(100);
      if (sErr) throw sErr;
      // Get course hours for each student
      const enriched = await Promise.all((students ?? []).map(async (s: Record<string, unknown>) => {
        const { data: courses } = await db
          .from("courses")
          .select("total_hours, current_hour, remaining_hour")
          .eq("customer_id", s.id)
          .gt("remaining_hour", 0)
          .order("started_at", { ascending: false });
        const totalRemaining = (courses ?? []).reduce((sum: number, c: Record<string, number>) => sum + (c.remaining_hour ?? 0), 0);
        const totalHours = (courses ?? []).reduce((sum: number, c: Record<string, number>) => sum + (c.total_hours ?? 0), 0);
        return { ...s, totalRemaining, totalHours };
      }));
      return { students: enriched, count: enriched.length };
    }

    case "search_students": {
      const query = String(args.query ?? "").trim();
      if (!query) throw new Error("query is required");
      const { data: found, error: fErr } = await db
        .from("customers")
        .select("id, name, phone, sales_status, age")
        .ilike("name", `%${query}%`)
        .limit(20);
      if (fErr) throw fErr;
      return { students: found, count: (found ?? []).length };
    }

    case "create_student_from_chat": {
      const name = String(args.name ?? "").trim();
      if (!name) throw new Error("name is required");
      // Create customer
      const { data: newCustomer, error: cErr } = await db
        .from("customers")
        .insert({
          name,
          phone: args.phone ? String(args.phone) : null,
          age: args.age ? Number(args.age) : null,
          learning_goal: args.learningGoal ? String(args.learningGoal) : null,
          notes: args.notes ? String(args.notes) : null,
        })
        .select("id, name")
        .single();
      if (cErr) throw new Error(translateDbError(cErr));
      await db.from("sales_status_history").insert({ customer_id: newCustomer.id, to_status: "new_lead", note: "สร้างโดย AI จากแชท" });

      let course = null;
      let booking = null;
      // Create course if hours specified
      if (args.totalHours && Number(args.totalHours) > 0) {
        const totalHours = Number(args.totalHours);
        const courseAmount = args.courseAmount ? Number(args.courseAmount) : null;
        const { data: newCourse, error: crErr } = await db
          .from("courses")
          .insert({
            customer_id: newCustomer.id,
            total_hours: totalHours,
            current_hour: 0,
            remaining_hour: totalHours,
            course_amount: courseAmount,
            started_at: new Date().toISOString(),
          })
          .select("id")
          .single();
        if (!crErr) course = newCourse;
        // Record payment if amount specified
        if (courseAmount && courseAmount > 0) {
          await db.from("transactions").insert({
            type: "income",
            category: "course_payment",
            amount: courseAmount,
            description: `คอร์ส ${totalHours} ชั่วโมง - ${name}`,
            customer_id: newCustomer.id,
            course_id: course?.id,
          }).catch(() => {});
          // Mark as won
          await db.from("customers").update({ sales_status: "won" }).eq("id", newCustomer.id);
          await db.from("sales_status_history").insert({ customer_id: newCustomer.id, from_status: "new_lead", to_status: "won", note: `ชำระ ${courseAmount} บาท สำหรับ ${totalHours} ชั่วโมง` });
        }
      }

      // Book first lesson if time specified
      if (args.bookingStartTime && args.teacherId) {
        const startTime = String(args.bookingStartTime);
        const endTime = args.bookingEndTime ? String(args.bookingEndTime) : new Date(new Date(startTime).getTime() + 60 * 60 * 1000).toISOString();
        const title = `ทดลอง${name.replace(/\s+/g, "").toUpperCase()}`;
        const { data: newBooking, error: bErr } = await db
          .from("bookings")
          .insert({
            customer_id: newCustomer.id,
            course_id: course?.id ?? null,
            teacher_id: String(args.teacherId),
            title,
            lesson_type: "normal",
            is_trial: true,
            status: "confirmed",
            start_time: startTime,
            end_time: endTime,
          })
          .select("id, title, start_time")
          .single();
        if (!bErr) booking = newBooking;
      }

      return { student: newCustomer, course, booking, created: true };
    }

    case "get_student_detail": {
      const customerId = args.customerId ? String(args.customerId) : null;
      const studentName = args.studentName ? String(args.studentName) : null;
      let targetId = customerId;
      if (!targetId && studentName) {
        const { data: found } = await db.from("customers").select("id").ilike("name", `%${studentName}%`).limit(1).maybeSingle();
        targetId = found?.id;
      }
      if (!targetId) throw new Error("ไม่พบนักเรียนที่ระบุ");
      const [{ data: student }, { data: courses }, { data: bookings }, { data: transactions }] = await Promise.all([
        db.from("customers").select("*").eq("id", targetId).single(),
        db.from("courses").select("*").eq("customer_id", targetId).order("started_at", { ascending: false }),
        db.from("bookings").select("id, title, start_time, end_time, status, lesson_type, is_trial").eq("customer_id", targetId).order("start_time", { ascending: false }).limit(20),
        db.from("transactions").select("id, type, category, amount, transaction_date, description").eq("customer_id", targetId).order("transaction_date", { ascending: false }).limit(20),
      ]);
      return { student, courses: courses ?? [], recentBookings: bookings ?? [], recentTransactions: transactions ?? [] };
    }

    case "list_upcoming_lessons": {
      const period = String(args.period ?? "today");
      let startDate: string;
      let endDate: string;
      const now = new Date();
      if (period === "today") {
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
        endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).toISOString();
      } else if (period === "tomorrow") {
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).toISOString();
        endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 2).toISOString();
      } else if (period === "week") {
        startDate = now.toISOString();
        endDate = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString();
      } else {
        startDate = args.startDate ? String(args.startDate) + "T00:00:00Z" : now.toISOString();
        endDate = args.endDate ? String(args.endDate) + "T23:59:59Z" : new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString();
      }
      const { data: lessons, error: lErr } = await db
        .from("bookings")
        .select("id, title, start_time, end_time, status, lesson_type, is_trial, customer_id")
        .in("status", ["confirmed", "rescheduled"])
        .gte("start_time", startDate)
        .lt("start_time", endDate)
        .order("start_time", { ascending: true });
      if (lErr) throw lErr;
      // Enrich with customer names
      const enriched = await Promise.all((lessons ?? []).map(async (l: Record<string, unknown>) => {
        const { data: cust } = await db.from("customers").select("name").eq("id", l.customer_id).maybeSingle();
        return { ...l, customerName: cust?.name ?? "Unknown" };
      }));
      return { lessons: enriched, count: enriched.length, period, startDate, endDate };
    }

    case "generate_content": {
      // This is a client-side feature — return instructions for the frontend to call the edge function
      const contentType = String(args.contentType ?? "tiktok_script");
      const topic = args.topic ? String(args.topic) : null;
      const language = args.language ? String(args.language) : "th";
      const model = args.model ? String(args.model) : "gemini";
      return {
        action: "generate_content",
        contentType,
        topic,
        language,
        model,
        instruction: `เปิดหน้า Marketing Skills หรือ Video Script Writer แล้วสร้าง ${contentType} หัวข้อ: ${topic || '(สุ่มหัวข้อ TIGA)'} ภาษา: ${language} โมเดล: ${model}`,
        navigateTo: contentType.includes("script") || contentType === "tiktok_script" || contentType === "reels_script" ? "/video-script-writer" : "/marketing-skills",
      };
    }

    case "generate_images": {
      const article = String(args.article ?? "");
      if (!article) throw new Error("article is required");
      const sceneCount = args.sceneCount ? Number(args.sceneCount) : 4;
      const model = args.model ? String(args.model) : "gemini";
      return {
        action: "generate_images",
        article: article.slice(0, 5000),
        sceneCount,
        model,
        instruction: `เปิดหน้า Image Studio แล้ววางบทความวิเคราะห์เป็น ${sceneCount} ฉาก`,
        navigateTo: "/images",
      };
    }

    case "generate_voiceover": {
      const text = String(args.text ?? "");
      if (!text) throw new Error("text is required");
      const voiceId = args.voiceId ? String(args.voiceId) : null;
      const gender = args.gender ? String(args.gender) : "female";
      const lang = args.language ? String(args.language) : "th";
      return {
        action: "generate_voiceover",
        text: text.slice(0, 5000),
        voiceId,
        gender,
        language: lang,
        instruction: `เปิดหน้า Voice Over แล้วสร้างเสียงจากบทความ`,
        navigateTo: "/video-articles",
      };
    }

    case "get_finance_summary": {
      const period = String(args.period ?? "month");
      const now = new Date();
      let startDate: string;
      if (period === "today") {
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString().slice(0, 10);
      } else if (period === "week") {
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
      } else if (period === "quarter") {
        startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
      } else if (period === "year") {
        startDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
      } else {
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
      }
      const endDate = now.toISOString().slice(0, 10);
      const summary = await sumTransactions(db, startDate, endDate);
      const categoryFilter = args.category ? String(args.category) : null;
      let filteredIncome = summary.income;
      let filteredExpenses = summary.expenses;
      if (categoryFilter) {
        filteredIncome = summary.income.filter((t: Record<string, unknown>) => t.category === categoryFilter);
        filteredExpenses = summary.expenses.filter((t: Record<string, unknown>) => t.category === categoryFilter);
      }
      const totalIncome = filteredIncome.reduce((s: number, t: Record<string, number>) => s + (t.amount ?? 0), 0);
      const totalExpenses = filteredExpenses.reduce((s: number, t: Record<string, number>) => s + (t.amount ?? 0), 0);
      return {
        period,
        startDate,
        endDate,
        totalIncome,
        totalExpenses,
        profit: totalIncome - totalExpenses,
        incomeCount: filteredIncome.length,
        expenseCount: filteredExpenses.length,
      };
    }

    case "list_pending_approvals": {
      const { data: approvals, error: aErr } = await db
        .from("approvals")
        .select("id, action_type, action_payload, requested_by, status, created_at, notes")
        .eq("status", "pending")
        .order("created_at", { ascending: false })
        .limit(50);
      if (aErr) throw aErr;
      return { approvals: approvals ?? [], count: (approvals ?? []).length };
    }

    case "delegate_to_department": {
      // Chief of Staff command channel: deliver the directive into the target
      // department's own conversation and have that department's agent answer
      // it immediately (synchronously, so the CoS can quote the result back
      // to the owner in the same turn). Refuse self/cos targets — delegation
      // flows downward only (departments.ts).
      const targetSlug = String(args.department ?? "");
      const directive = String(args.directive ?? "").trim();
      if (!directive) return { error: "คำสั่งว่างเปล่า — ระบุ directive ที่ชัดเจน" };
      if (targetSlug === CHIEF_OF_STAFF_SLUG) return { error: "Chief of Staff ไม่สั่งงานตัวเองได้" };
      if (!deps.delegate) return { error: "ระบบส่งงานยังไม่พร้อม ลองใหม่อีกครั้ง" };
      return await deps.delegate(targetSlug, directive);
    }

    case "create_agent": {
      const label = String(args.label ?? "").trim();
      const role = String(args.role ?? "").trim();
      if (!label || !role) return { error: "ต้องระบุชื่อเอเจนต์ (label) และหน้าที่ (role)" };
      if (!deps.createAgent) return { error: "ตอนนี้สร้างเอเจนต์ไม่ได้ในแชทนี้" };
      return await deps.createAgent({
        label,
        role,
        slug: args.slug ? String(args.slug) : undefined,
        instructions: args.instructions ? String(args.instructions) : undefined,
      });
    }

    case "message_chief_of_staff": {
      const message = String(args.message ?? "").trim();
      if (!message) return { error: "ข้อความว่างเปล่า" };
      if (!deps.messageChief) return { error: "ตอนนี้ส่งข้อความถึง Chief of Staff ไม่ได้ในแชทนี้" };
      return await deps.messageChief(message);
    }

    default: {
      const marketingResult = await executeMarketingTool(call.name, args as Record<string, unknown>, db);
      if (marketingResult !== null) return marketingResult;
      throw new Error(`Unknown tool: ${call.name}`);
    }
  }
}
