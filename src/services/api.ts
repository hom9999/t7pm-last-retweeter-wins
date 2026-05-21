/**
 * API service for communicating with the T7PM FastAPI backend.
 * Fetches real tweet data and retweeters via SocialData.tools API.
 */

import {
  BackendHealthResponse,
  BackendGameStateResponse,
  RetweeterData,
  RetweetEvent,
} from '../types';

const API_BASE = import.meta.env.VITE_API_BASE || 'https://api.t7pm.com';
const POLL_INTERVAL_MS = 15_000; // 15 seconds (respectful of API rate limits)

/**
 * Check if the backend is available and configured.
 */
export async function checkBackendHealth(): Promise<BackendHealthResponse | null> {
  try {
    const response = await fetch(`${API_BASE}/api/health`, {
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
  }
}

/**
 * Fetch the full game state from backend.
 * This is the primary endpoint — returns deadline, tweet data, and retweeters.
 */
export async function fetchGameState(): Promise<BackendGameStateResponse | null> {
  try {
    const response = await fetch(`${API_BASE}/api/game-state`, {
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) return null;
    const json: BackendGameStateResponse = await response.json();
    return json.success ? json : null;
  } catch {
    return null;
  }
}

/**
 * Convert a RetweeterData to a RetweetEvent for the frontend.
 * Upgrades Twitter avatar from _normal (48px) to _bigger (73px) for better quality.
 */
export function retweeterToEvent(rt: RetweeterData): RetweetEvent {
  // Upgrade avatar resolution: _normal → _bigger
  let avatarUrl = rt.profile_image_url || '';
  if (avatarUrl.includes('_normal.')) {
    avatarUrl = avatarUrl.replace('_normal.', '_bigger.');
  }
  const fallbackUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(rt.name)}&background=f5a623&color=fff&size=48&bold=true`;

  // Use backend's first_seen_at timestamp (seconds) if available, otherwise fallback to now
  const timestamp = rt.first_seen_at ? rt.first_seen_at * 1000 : Date.now();

  return {
    id: `real_${rt.id}`,
    username: rt.screen_name,
    displayName: rt.name,
    avatarUrl: avatarUrl || fallbackUrl,
    timestamp,
  };
}

/**
 * Compare two retweeter arrays to detect new retweeters.
 * Returns only the new ones that weren't in the previous list.
 */
export function findNewRetweeters(
  current: RetweeterData[],
  previousIds: Set<string>
): RetweeterData[] {
  return current.filter((rt) => !previousIds.has(rt.id));
}

/** localStorage key for persisting the deadline */
export const DEADLINE_STORAGE_KEY = 't7pm_deadline';

/**
 * Save deadline and graceStart to localStorage for instant recovery on page refresh.
 */
export function saveDeadline(deadline: number, graceStart?: number): void {
  try {
    localStorage.setItem(DEADLINE_STORAGE_KEY, JSON.stringify({
      deadline,
      graceStart: graceStart ?? 0,
      savedAt: Date.now(),
    }));
  } catch {
    // localStorage may be unavailable
  }
}

/**
 * Load deadline from localStorage.
 * Returns { deadline, graceStart } or null if not found.
 */
export function loadDeadline(): { deadline: number; graceStart: number } | null {
  try {
    const raw = localStorage.getItem(DEADLINE_STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data.deadline) return null;
    return { deadline: data.deadline, graceStart: data.graceStart ?? 0 };
  } catch {
    return null;
  }
}

export { POLL_INTERVAL_MS };
