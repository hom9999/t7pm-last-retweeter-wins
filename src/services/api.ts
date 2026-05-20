/**
 * API service for communicating with the T7PM FastAPI backend.
 * Fetches real tweet data and retweeters via SocialData.tools API.
 */

import {
  BackendHealthResponse,
  BackendTweetResponse,
  BackendRetweetersResponse,
  TweetData,
  RetweeterData,
  RetweetEvent,
} from '../types';

const API_BASE = 'http://localhost:8000';
const TWEET_ID = '2056621413172441367';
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
 * Fetch real tweet data from the backend.
 */
export async function fetchTweetData(): Promise<TweetData | null> {
  try {
    const response = await fetch(`${API_BASE}/api/tweet?tweet_id=${TWEET_ID}`, {
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) return null;
    const json: BackendTweetResponse = await response.json();
    return json.success ? json.data : null;
  } catch {
    return null;
  }
}

/**
 * Fetch real retweeters from the backend.
 */
export async function fetchRetweeters(): Promise<RetweeterData[] | null> {
  try {
    const response = await fetch(
      `${API_BASE}/api/retweeters?tweet_id=${TWEET_ID}`,
      { signal: AbortSignal.timeout(15000) }
    );
    if (!response.ok) return null;
    const json: BackendRetweetersResponse = await response.json();
    return json.success ? json.data : null;
  } catch {
    return null;
  }
}

/**
 * Convert a RetweeterData to a RetweetEvent for the frontend.
 */
export function retweeterToEvent(rt: RetweeterData): RetweetEvent {
  return {
    id: `real_${rt.id}`,
    username: rt.screen_name,
    displayName: rt.name,
    avatarUrl: rt.profile_image_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(rt.name)}&background=f5a623&color=fff&size=48&bold=true`,
    timestamp: Date.now(),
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

export { POLL_INTERVAL_MS };
