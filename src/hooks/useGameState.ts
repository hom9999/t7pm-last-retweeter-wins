import { useState, useEffect, useCallback, useRef } from 'react';
import { GameState, RetweetEvent, GamePhase, ConnectionStatus } from '../types';
import {
  checkBackendHealth,
  fetchTweetData,
  fetchRetweeters,
  retweeterToEvent,
  findNewRetweeters,
  POLL_INTERVAL_MS,
} from '../services/api';

/** Game constants */
const INITIAL_COUNTDOWN_SECONDS = 30 * 60; // 30 minutes
const ADD_TIME_PER_RT = 5 * 60; // 5 minutes
const INITIAL_PRIZE = 100;
const PRIZE_CAP = 2000;
const PRIZE_INCREMENT_RTS = 100;
const PRIZE_INCREMENT_AMOUNT = 50;
const MAX_RECENT_RETWEETS = 20;
const GAME_END_GRACE_SECONDS = 5 * 60; // 5 minutes without new RT

/**
 * Calculate prize pool based on total RT count.
 */
function calculatePrizePool(totalRTs: number): number {
  const increments = Math.floor(totalRTs / PRIZE_INCREMENT_RTS);
  const pool = INITIAL_PRIZE + increments * PRIZE_INCREMENT_AMOUNT;
  return Math.min(pool, PRIZE_CAP);
}

/**
 * Create the initial game state.
 */
function createInitialState(): GameState {
  return {
    phase: 'running' as GamePhase,
    countdownSeconds: INITIAL_COUNTDOWN_SECONDS,
    totalRetweets: 0,
    prizePool: INITIAL_PRIZE,
    prizeCap: PRIZE_CAP,
    lastRetweeter: null,
    recentRetweets: [],
    timeSinceLastRT: 0,
    addTimePerRT: ADD_TIME_PER_RT,
    initialCountdown: INITIAL_COUNTDOWN_SECONDS,
    initialPrize: INITIAL_PRIZE,
    prizeIncrementRTs: PRIZE_INCREMENT_RTS,
    prizeIncrementAmount: PRIZE_INCREMENT_AMOUNT,
  };
}

/**
 * Custom hook to manage the game state.
 * Always fetches real data from the backend. No simulation mode.
 */
export function useGameState() {
  const [state, setState] = useState<GameState>(createInitialState);
  const [newRTEvent, setNewRTEvent] = useState<RetweetEvent | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('connecting');

  const countdownTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastRTTimestampRef = useRef<number>(Date.now());
  const pollTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const knownRetweeterIdsRef = useRef<Set<string>>(new Set());
  const lastKnownRTCountRef = useRef<number>(0);

  /** Add a new retweet event to the game */
  const addRetweet = useCallback((event: RetweetEvent) => {
    setState((prev) => {
      if (prev.phase === 'ended') return prev;

      const newTotalRTs = prev.totalRetweets + 1;
      const newPrizePool = calculatePrizePool(newTotalRTs);
      const newCountdown = prev.countdownSeconds + ADD_TIME_PER_RT;
      const cappedCountdown = Math.min(newCountdown, 60 * 60); // Cap at 1 hour

      const newRecentRetweets = [event, ...prev.recentRetweets].slice(0, MAX_RECENT_RETWEETS);

      return {
        ...prev,
        phase: 'running' as GamePhase,
        countdownSeconds: cappedCountdown,
        totalRetweets: newTotalRTs,
        prizePool: newPrizePool,
        lastRetweeter: event,
        recentRetweets: newRecentRetweets,
        timeSinceLastRT: 0,
      };
    });

    lastRTTimestampRef.current = Date.now();
    setNewRTEvent(event);

    // Clear the new RT event after animation time
    setTimeout(() => setNewRTEvent(null), 1000);
  }, []);

  /** Update state from real tweet data */
  const updateFromRealData = useCallback((tweetData: { retweet_count: number }) => {
    setState((prev) => {
      if (prev.phase === 'ended') return prev;

      const newPrizePool = calculatePrizePool(tweetData.retweet_count);
      return {
        ...prev,
        totalRetweets: tweetData.retweet_count,
        prizePool: newPrizePool,
      };
    });
  }, []);

  /** Countdown tick - runs every second */
  useEffect(() => {
    if (state.phase !== 'running') return;

    countdownTimerRef.current = setInterval(() => {
      setState((prev) => {
        if (prev.phase !== 'running') return prev;

        const newCountdown = Math.max(0, prev.countdownSeconds - 1);
        const timeSinceLastRT = Math.floor((Date.now() - lastRTTimestampRef.current) / 1000);

        // Game ends when countdown is 0 and grace period has passed
        if (newCountdown === 0 && timeSinceLastRT >= GAME_END_GRACE_SECONDS) {
          return { ...prev, countdownSeconds: 0, phase: 'ended' as GamePhase, timeSinceLastRT };
        }

        return { ...prev, countdownSeconds: newCountdown, timeSinceLastRT };
      });
    }, 1000);

    return () => {
      if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
    };
  }, [state.phase]);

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

  /** Polling loop for real tweet data and retweeters */
  useEffect(() => {
    if (connectionStatus === 'disconnected' || state.phase === 'ended') {
      if (pollTimerRef.current) {
        clearInterval(pollTimerRef.current);
        pollTimerRef.current = null;
      }
      return;
    }

    const pollData = async () => {
      try {
        // Fetch tweet stats
        const tweetData = await fetchTweetData();
        if (tweetData) {
          updateFromRealData(tweetData);

          // Detect new RTs by count change — if count increased, fetch retweeters
          if (tweetData.retweet_count > lastKnownRTCountRef.current) {
            lastKnownRTCountRef.current = tweetData.retweet_count;

            // Fetch retweeters to get details
            const retweeters = await fetchRetweeters();
            if (retweeters && retweeters.length > 0) {
              const newOnes = findNewRetweeters(retweeters, knownRetweeterIdsRef.current);

              // Update known set
              retweeters.forEach((rt) => knownRetweeterIdsRef.current.add(rt.id));

              // Add new retweeters as events (newest first, which is the API order)
              for (let i = newOnes.length - 1; i >= 0; i--) {
                const event = retweeterToEvent(newOnes[i]);
                addRetweet(event);
              }
            }
          }

          setConnectionStatus('connected');
        }
      } catch (err) {
        console.warn('[T7PM] Polling error:', err);
        // Transient errors are normal; don't disconnect on a single failure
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
  }, [connectionStatus, state.phase, addRetweet, updateFromRealData]);

  /** Reset the game */
  const resetGame = useCallback(() => {
    setState(createInitialState());
    lastRTTimestampRef.current = Date.now();
    knownRetweeterIdsRef.current = new Set();
    lastKnownRTCountRef.current = 0;
  }, []);

  return {
    state,
    newRTEvent,
    addRetweet,
    resetGame,
    connectionStatus,
  };
}
