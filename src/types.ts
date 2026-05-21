/** Represents a retweet event */
export interface RetweetEvent {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string;
  timestamp: number;
}

/** Game phase states */
export type GamePhase = 'running' | 'grace' | 'ended';

/** Connection status to backend */
export type ConnectionStatus = 'connecting' | 'connected' | 'disconnected';

/** Core game state */
export interface GameState {
  phase: GamePhase;
  countdownSeconds: number;
  totalRetweets: number;
  participantCount: number;  // Actual number of unique retweeters from backend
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
  /** Absolute deadline timestamp in seconds (from backend) */
  deadline: number;
  /** Grace period start timestamp in seconds (from backend, 0 when not in grace) */
  graceStart: number;
  /** Grace period remaining seconds (only when phase=grace) */
  graceRemaining: number;
  /** Tweet fields for dynamic rendering */
  tweetId: string;
  tweetText: string;
  tweetUserName: string;
  tweetUserScreenName: string;
  tweetUserImage: string;
  tweetUserVerified: boolean;
  tweetViewCount: number;
  tweetFavoriteCount: number;
  tweetUrl: string;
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
  /** Unix timestamp (seconds) when this retweeter was first detected by backend */
  first_seen_at?: number;
}

/** Backend health check response */
export interface BackendHealthResponse {
  status: string;
  api_configured: boolean;
  tweet_id: string;
}

/** Backend game state response (from /api/game-state) */
export interface BackendGameStateResponse {
  success: boolean;
  game: {
    phase: string;
    deadline: number;
    grace_start: number;
    countdown_seconds: number;
    grace_remaining: number;
    total_retweets: number;
    prize_pool: number;
    prize_cap: number;
    add_time_per_rt: number;
    initial_countdown: number;
    initial_prize: number;
    prize_increment_rts: number;
    prize_increment_amount: number;
  };
  tweet: TweetData;
  retweeters: RetweeterData[];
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
