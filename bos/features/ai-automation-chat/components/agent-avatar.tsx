"use client";

import {
  Bot,
  Brain,
  BookOpen,
  Briefcase,
  Calculator,
  Camera,
  Code,
  Globe,
  Headphones,
  Heart,
  Lightbulb,
  Megaphone,
  MessageSquare,
  Music,
  Palette,
  PenTool,
  Rocket,
  Settings,
  Share2,
  Shield,
  ShoppingCart,
  Sparkles,
  Star,
  Target,
  TrendingUp,
  Users,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { AgentIconId } from "../lib/agent-profiles";

// One entry per id in AGENT_ICON_IDS (lib/agent-profiles.ts).
export const AGENT_ICONS: Record<AgentIconId, LucideIcon> = {
  bot: Bot,
  brain: Brain,
  sparkles: Sparkles,
  rocket: Rocket,
  target: Target,
  shield: Shield,
  heart: Heart,
  star: Star,
  zap: Zap,
  lightbulb: Lightbulb,
  megaphone: Megaphone,
  trending: TrendingUp,
  briefcase: Briefcase,
  calculator: Calculator,
  book: BookOpen,
  camera: Camera,
  code: Code,
  headphones: Headphones,
  palette: Palette,
  music: Music,
  pen: PenTool,
  globe: Globe,
  wrench: Wrench,
  users: Users,
  settings: Settings,
  cart: ShoppingCart,
  share: Share2,
  message: MessageSquare,
};

export function iconIdOf(icon: LucideIcon): AgentIconId | null {
  for (const [id, component] of Object.entries(AGENT_ICONS)) {
    if (component === icon) return id as AgentIconId;
  }
  return null;
}

// One row of the department list / one chat. `bg` is the built-in Tailwind class;
// `hex` (a colour picked in the editor) wins over it when present.
export interface Department {
  slug: string;
  label: string;
  // The name before an owner rename (shown by "restore").
  baseLabel: string;
  icon: LucideIcon;
  color: string;
  bg: string;
  systemPrompt: string;
  custom?: boolean;
  // Look / placement overrides from the agent_profiles setting.
  hex?: string;
  emoji?: string;
  colorId?: string;
  iconId?: string;
  group?: string;
  customized?: boolean;
}

export function AgentAvatar({
  icon: Icon,
  bg,
  hex,
  emoji,
  size = 44,
  className,
}: {
  icon: LucideIcon;
  bg?: string;
  hex?: string;
  emoji?: string;
  size?: number;
  className?: string;
}) {
  return (
    <div
      className={cn("flex shrink-0 select-none items-center justify-center rounded-full", !hex && bg, className)}
      style={{ width: size, height: size, ...(hex ? { backgroundColor: hex } : {}) }}
    >
      {emoji ? (
        <span aria-hidden="true" style={{ fontSize: size * 0.5, lineHeight: 1 }}>
          {emoji}
        </span>
      ) : (
        <Icon className="text-white" style={{ width: size * 0.45, height: size * 0.45 }} />
      )}
    </div>
  );
}

export function DeptAvatar({ dept, size = 44 }: { dept: Department; size?: number }) {
  return <AgentAvatar icon={dept.icon} bg={dept.bg} hex={dept.hex} emoji={dept.emoji} size={size} />;
}
