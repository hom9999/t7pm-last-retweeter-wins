import { useState, useEffect, useCallback, useRef } from 'react';
import { GameState, RetweetEvent, GamePhase, ConnectionStatus } from '../types';
import {
  checkBackendHealth,
  fetchGameState,
  retweeterToEvent,
  findNewRetweeters,
  saveDeadline,
  loadDeadline,
  POLL_INTERVAL_MS,
} from '../services/api';

/** Game constants (fallback, backend is source of truth) */
const ADD_TIME_PER_RT = 5 * 60; // 5 minutes
const MAX_RECENT_RETWEETS = 20;
const GAME_END_GRACE_SECONDS = 5 * 60; // 5 minutes without new RT

/**
 * Create the initial game state.
 * Uses cached deadline and graceStart from localStorage if available.
 */
function createInitialState(): GameState {
  const cached = loadDeadline();
  const now = Date.now() / 1000;

  // If no cached deadline, set a local one 30 min from now
  // This gets overwritten once the backend responds
  const deadline = cached ? cached.deadline : now + 30 * 60;
  const graceStart = cached ? cached.graceStart : 0;
  const remaining = Math.max(0, Math.floor(deadline - now));

  // Determine initial phase from cached data
  let phase: GamePhase = 'running';
  if (remaining === 0) {
    if (graceStart > 0) {
      const graceRemaining = Math.max(0, Math.floor(graceStart + GAME_END_GRACE_SECONDS - now));
      phase = graceRemaining > 0 ? 'grace' : 'ended';
    } else {
      phase = 'ended';
    }
  }

  return {
    phase,
    countdownSeconds: remaining,
    totalRetweets: 0,
    participantCount: 0,
    prizePool: 100,
    prizeCap: 2000,
    lastRetweeter: null,
    recentRetweets: [],
    timeSinceLastRT: 0,
    addTimePerRT: ADD_TIME_PER_RT,
    initialCountdown: 30 * 60,
    initialPrize: 100,
    prizeIncrementRTs: 100,
    prizeIncrementAmount: 50,
    deadline,
    graceStart,
    graceRemaining: phase === 'grace' && graceStart > 0
      ? Math.max(0, Math.floor(graceStart + GAME_END_GRACE_SECONDS - now))
      : 0,
    tweetId: '',
    tweetText: '',
    tweetUserName: '',
    tweetUserScreenName: '',
    tweetUserImage: '',
    tweetUserVerified: false,
    tweetViewCount: 0,
    tweetFavoriteCount: 0,
    tweetUrl: '',
  };
}

/**
 * Custom hook to manage the game state.
 * Uses backend-driven deadline for countdown persistence across refreshes.
 */
export function useGameState() {
  const [state, setState] = useState<GameState>(createInitialState);
  const [newRTEvent, setNewRTEvent] = useState<RetweetEvent | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('connecting');

  const countdownTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pollTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const knownRetweeterIdsRef = useRef<Set<string>>(new Set());
  const lastSyncedRTCountRef = useRef<number>(0);

  /** Add a new retweet event to the game */
  const addRetweet = useCallback((event: RetweetEvent) => {
    setState((prev) => {
      if (prev.phase === 'ended') return prev;

      const newRecentRetweets = [event, ...prev.recentRetweets].slice(0, MAX_RECENT_RETWEETS);

      return {
        ...prev,
        phase: 'running' as GamePhase,
        lastRetweeter: event,
        recentRetweets: newRecentRetweets,
        timeSinceLastRT: 0,
      };
    });

    setNewRTEvent(event);

    // Clear the new RT event after animation time
    setTimeout(() => setNewRTEvent(null), 1000);
  }, []);

  /** Countdown tick - runs every second, calculates from deadline and graceStart */
  useEffect(() => {
    countdownTimerRef.current = setInterval(() => {
      setState((prev) => {
        if (prev.phase === 'ended') return prev;

        const now = Date.now() / 1000;
        const remaining = Math.max(0, Math.floor(prev.deadline - now));

        // Countdown still going
        if (remaining > 0) {
          return {
            ...prev,
            countdownSeconds: remaining,
            phase: 'running' as GamePhase,
          };
        }

        // Countdown hit 0 — check grace period
        if (prev.graceStart > 0) {
          const graceRemaining = Math.max(0, Math.floor(prev.graceStart + GAME_END_GRACE_SECONDS - now));
          if (graceRemaining > 0) {
            return {
              ...prev,
              countdownSeconds: 0,
              phase: 'grace' as GamePhase,
              graceRemaining,
            };
          }
          // Grace expired → game ends
          return {
            ...prev,
            countdownSeconds: 0,
            phase: 'ended' as GamePhase,
            graceRemaining: 0,
          };
        }

        // No grace start yet (shouldn't happen if backend is connected)
        // Enter grace phase with local estimation
        return {
          ...prev,
          countdownSeconds: 0,
          phase: 'grace' as GamePhase,
          graceRemaining: GAME_END_GRACE_SECONDS,
        };
      });
    }, 1000);

    return () => {
      if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
    };
  }, []);

  /** Check backend health on mount */
  useEffect(() => {
    checkBackendHealth().then((health) => {
      if (health && health.api_configured) {
        setConnectionStatus('connected');
      } else {
        console.warn('[T7PM] Backend unavailable or API key not configured');
        setConnectionStatus('disconnected');
      }
    });
  }, []);

  /** Polling loop — fetch full game state from backend */
  useEffect(() => {
    // Don't poll if backend is confirmed disconnected
    if (connectionStatus === 'disconnected') return;

    const pollData = async () => {
      try {
        const response = await fetchGameState();
        if (!response) return;

        const { game, tweet, retweeters } = response;
        const now = Date.now() / 1000;

        // Detect new retweeters BEFORE setState (avoid StrictMode double-invoke side effects)
        const newOnes = findNewRetweeters(retweeters, knownRetweeterIdsRef.current);
        // Update known IDs ref OUTSIDE setState
        retweeters.forEach((rt) => knownRetweeterIdsRef.current.add(rt.id));

        // Convert new retweeters to events OUTSIDE setState
        const newEvents: RetweetEvent[] = [];
        for (let i = newOnes.length - 1; i >= 0; i--) {
          newEvents.push(retweeterToEvent(newOnes[i]));
        }

        // Update state from backend (pure — no side effects inside setState)
        setState((prev) => {
          const countdownSeconds = Math.max(0, Math.floor(game.deadline - now));
          const phase = game.phase as GamePhase;

          // Prepend new events to existing recent retweets
          let recentRetweets = prev.recentRetweets;
          let lastRetweeter = prev.lastRetweeter;
          for (const event of newEvents) {
            recentRetweets = [event, ...recentRetweets].slice(0, MAX_RECENT_RETWEETS);
            lastRetweeter = event;
          }

          return {
            ...prev,
            phase,
            countdownSeconds,
            totalRetweets: game.total_retweets,
            participantCount: retweeters.length,
            prizePool: game.prize_pool,
            prizeCap: game.prize_cap,
            lastRetweeter,
            recentRetweets,
            addTimePerRT: game.add_time_per_rt,
            initialCountdown: game.initial_countdown,
            initialPrize: game.initial_prize,
            prizeIncrementRTs: game.prize_increment_rts,
            prizeIncrementAmount: game.prize_increment_amount,
            deadline: game.deadline,
            graceStart: game.grace_start,
            graceRemaining: game.grace_remaining,
            // Dynamic tweet data
            tweetId: tweet.id,
            tweetText: tweet.text,
            tweetUserName: tweet.user_name,
            tweetUserScreenName: tweet.user_screen_name,
            tweetUserImage: tweet.user_profile_image,
            tweetUserVerified: tweet.user_verified,
            tweetViewCount: tweet.view_count,
            tweetFavoriteCount: tweet.favorite_count,
            tweetUrl: `https://x.com/${tweet.user_screen_name}/status/${tweet.id}`,
          };
        });

        // Fire animation events OUTSIDE setState
        newEvents.forEach((event, i) => {
          setTimeout(() => setNewRTEvent(event), i * 200);
          setTimeout(() => setNewRTEvent(null), i * 200 + 1000);
        });

        // Save deadline and graceStart to localStorage
        saveDeadline(game.deadline, game.grace_start);
        lastSyncedRTCountRef.current = game.total_retweets;
        setConnectionStatus('connected');
      } catch (err) {
        console.warn('[T7PM] Polling error:', err);
      }
    };

    pollData(); // Initial fetch immediately

    pollTimerRef.current = setInterval(pollData, POLL_INTERVAL_MS);

    return () => {
      if (pollTimerRef.current) {
        clearInterval(pollTimerRef.current);
        pollTimerRef.current = null;
      }
    };
  }, [connectionStatus]);

  /** Reset the game */
  const resetGame = useCallback(() => {
    const now = Date.now() / 1000;
    const newDeadline = now + 30 * 60;
    setState((prev) => ({
      ...prev,
      phase: 'running' as GamePhase,
      countdownSeconds: 30 * 60,
      totalRetweets: 0,
      participantCount: 0,
      prizePool: 100,
      lastRetweeter: null,
      recentRetweets: [],
      timeSinceLastRT: 0,
      deadline: newDeadline,
      graceStart: 0,
      graceRemaining: 0,
    }));
    knownRetweeterIdsRef.current = new Set();
    lastSyncedRTCountRef.current = 0;
    saveDeadline(newDeadline, 0);
  }, []);

  return {
    state,
    newRTEvent,
    addRetweet,
    resetGame,
    connectionStatus,
  };
}
