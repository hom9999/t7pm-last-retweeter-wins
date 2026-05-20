/** Represents a retweet event */
export interface RetweetEvent {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string;
  timestamp: number;
}

/** Game phase states */
export type GamePhase = 'waiting' | 'running' | 'ended';

/** Connection status to backend */
export type ConnectionStatus = 'connecting' | 'connected' | 'disconnected';

/** Core game state */
export interface GameState {
  phase: GamePhase;
  countdownSeconds: number;
  totalRetweets: number;
  prizePool: number;
  prizeCap: number;
  lastRetweeter: RetweetEvent | null;
  recentRetweets: RetweetEvent[];
  timeSinceLastRT: number;
  addTimePerRT: number;
  initialCountdown: number;
  initialPrize: number;
  prizeIncrementRTs: number;
  prizeIncrementAmount: number;
}

/** Tweet data from backend API */
export interface TweetData {
  id: string;
  text: string;
  retweet_count: number;
  view_count: number;
  favorite_count: number;
  quote_count: number;
  reply_count: number;
  user_name: string;
  user_screen_name: string;
  user_profile_image: string;
  user_verified: boolean;
  user_followers_count: number;
  created_at: string;
}

/** Retweeter from backend API */
export interface RetweeterData {
  id: string;
  name: string;
  screen_name: string;
  profile_image_url: string;
  verified: boolean;
  followers_count: number;
}

/** Backend health check response */
export interface BackendHealthResponse {
  status: string;
  api_configured: boolean;
  tweet_id: string;
}

/** Backend tweet API response */
export interface BackendTweetResponse {
  success: boolean;
  data: TweetData;
}

/** Backend retweeters API response */
export interface BackendRetweetersResponse {
  success: boolean;
  data: RetweeterData[];
  count: number;
}
