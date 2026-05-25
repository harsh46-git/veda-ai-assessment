import { redisPublisher, CACHE_KEYS } from "./redis";
import type { IAssignment } from "../models/Assignment";

const CACHE_TTL_SECONDS = 60 * 5; // 5 min

export async function cacheAssignment(assignment: IAssignment): Promise<void> {
  try {
    await redisPublisher.set(
      CACHE_KEYS.assignment(assignment.id),
      JSON.stringify(assignment.toJSON()),
      "EX",
      CACHE_TTL_SECONDS
    );
  } catch (e: any) {
    console.warn("[cache] set failed:", e.message);
  }
}

export async function getCachedAssignment(id: string): Promise<any | null> {
  try {
    const raw = await redisPublisher.get(CACHE_KEYS.assignment(id));
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e: any) {
    console.warn("[cache] get failed:", e.message);
    return null;
  }
}

export async function invalidateAssignment(id: string): Promise<void> {
  try {
    await redisPublisher.del(CACHE_KEYS.assignment(id));
  } catch {}
}
