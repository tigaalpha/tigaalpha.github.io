import { sb } from "./supabase-client";

export type Peer = { id: string; name: string; model: string; glow: string; x?: number; y?: number; tx?: number; ty?: number; face?: number; hp?: number; t?: number; say?: string; sayT?: number; role?: string; isHost?: boolean };
export type Net = {
  code: string; id: string; host: boolean; role: string; t0: number; now: () => number; peers: Map<string, Peer>; war: boolean;
  sendStart: (planet: string, war?: boolean) => void; sendPos: (x: number, y: number, face: number, hp: number) => void; sendHit: (i: number, v: number) => void; sendEv: (k: string, n: number) => void; sendChat: (t: string) => void;
  on: (h: Partial<Handlers>) => void; leave: () => void;
};
type Handlers = { onPeers: (list: Peer[]) => void; onStart: (planet: string, war?: boolean) => void; onHit: (i: number, v: number, from: string) => void; onEv: (p: Peer | undefined, k: string, n: number) => void; onChat: (p: Peer | undefined, t: string) => void; onLeave: () => void };

/** Team war (plan 33 O3): teams are the pilots sorted by id, alternating, so every client works out the same split with no extra message. */
export const warTeamOf = (net: Net, id: string): number => { const ids = [net.id, ...net.peers.keys()].sort(); return Math.max(0, ids.indexOf(id)) % 2; };
/* Best times per map (plan 33 O5, supabase-adv-ranking-migration.sql — WRITTEN, NOT APPLIED by the owner yet). Both calls fail soft: with the SQL not applied, signed out or
   offline, a submit does nothing and the list is empty. The server refuses a time under the map's floor and flooding, so a false time can at worst sit on a board. */
export async function submitAdvTime(map: string, secs: number, pilot: string): Promise<void> {
  try { if (!(secs >= 8)) return; await sb.rpc("adv_submit_time", { p_map: map, p_secs: Math.round(secs), p_pilot: String(pilot || "Pilot").slice(0, 14) }); } catch (e) {}
}
export async function listAdvTop(map: string, limit = 10): Promise<{ pilot: string; secs: number }[]> {
  try { const { data, error } = await sb.rpc("adv_top_times", { p_map: map, p_limit: limit }); if (error || !Array.isArray(data)) return []; return data.map((r: any) => ({ pilot: String(r.pilot || "").slice(0, 14), secs: Number(r.secs) || 0 })); } catch (e) { return []; }
}

/* Community weekly raid (plan 35, supabase-adv-raid-migration.sql). Every call fails soft: not applied / signed out / offline = null. */
export async function raidAdd(n: number, room: string, map: string, secs: number): Promise<number | null> {
  try { const { data, error } = await sb.rpc("adv_raid_add2", { p_n: Math.max(1, Math.round(n)), p_room: room, p_map: map, p_secs: Math.max(0, Math.round(secs)) }); if (error || typeof data !== "number" || data < 0) return null; return data; } catch (e) { return null; }
}
export async function raidGet(): Promise<number | null> {
  try { const { data, error } = await sb.rpc("adv_raid_get"); if (error || typeof data !== "number") return null; return data; } catch (e) { return null; }
}
export const RAID_GOAL = 100000;
