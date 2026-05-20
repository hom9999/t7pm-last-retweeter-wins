/**
 * Integration tests for the useGameState hook.
 * Uses mocked API services to isolate from backend dependencies.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useGameState } from '../hooks/useGameState';

// Mock the API service module
vi.mock('../services/api', () => ({
  checkBackendHealth: vi.fn().mockResolvedValue(null),
  fetchTweetData: vi.fn().mockResolvedValue(null),
  fetchRetweeters: vi.fn().mockResolvedValue(null),
  retweeterToEvent: vi.fn(),
  findNewRetweeters: vi.fn().mockReturnValue([]),
  POLL_INTERVAL_MS: 15000,
}));

/** Helper: create a mock retweet event */
function makeRT(id: string, username: string) {
  return {
    id,
    username,
    displayName: `Display ${username}`,
    avatarUrl: 'https://example.com/avatar.png',
    timestamp: Date.now(),
  };
}

describe('useGameState (core logic)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
  });

  describe('initial state', () => {
    it('should start with phase "running"', () => {
      const { result } = renderHook(() => useGameState());
      expect(result.current.state.phase).toBe('running');
    });

    it('should start with countdown of 1800 seconds (30 min)', () => {
      const { result } = renderHook(() => useGameState());
      expect(result.current.state.countdownSeconds).toBe(1800);
    });

    it('should start with 0 total retweets', () => {
      const { result } = renderHook(() => useGameState());
      expect(result.current.state.totalRetweets).toBe(0);
    });

    it('should start with prize pool of 100 USDT', () => {
      const { result } = renderHook(() => useGameState());
      expect(result.current.state.prizePool).toBe(100);
    });

    it('should start with no last retweeter', () => {
      const { result } = renderHook(() => useGameState());
      expect(result.current.state.lastRetweeter).toBeNull();
    });

    it('should start with empty recent retweets', () => {
      const { result } = renderHook(() => useGameState());
      expect(result.current.state.recentRetweets).toEqual([]);
    });

    it('should expose game configuration constants in state', () => {
      const { result } = renderHook(() => useGameState());
      expect(result.current.state.prizeCap).toBe(2000);
      expect(result.current.state.addTimePerRT).toBe(300);
      expect(result.current.state.initialCountdown).toBe(1800);
      expect(result.current.state.initialPrize).toBe(100);
      expect(result.current.state.prizeIncrementRTs).toBe(100);
      expect(result.current.state.prizeIncrementAmount).toBe(50);
    });

    it('should have connectionStatus set to "connecting" initially', () => {
      const { result } = renderHook(() => useGameState());
      expect(result.current.connectionStatus).toBe('connecting');
    });
  });

  describe('addRetweet', () => {
    it('should increment total retweets', () => {
      const { result } = renderHook(() => useGameState());
      act(() => {
        result.current.addRetweet(makeRT('rt_1', 'TestUser'));
      });
      expect(result.current.state.totalRetweets).toBe(1);
    });

    it('should add 5 minutes (300s) to countdown on each RT', () => {
      const { result } = renderHook(() => useGameState());
      act(() => {
        result.current.addRetweet(makeRT('rt_1', 'TestUser'));
      });
      expect(result.current.state.countdownSeconds).toBe(2100);
    });

    it('should update last retweeter', () => {
      const { result } = renderHook(() => useGameState());
      const event = makeRT('rt_1', 'TestUser');
      act(() => {
        result.current.addRetweet(event);
      });
      expect(result.current.state.lastRetweeter).toEqual(event);
    });

    it('should add retweet to recent retweets', () => {
      const { result } = renderHook(() => useGameState());
      act(() => {
        result.current.addRetweet(makeRT('rt_1', 'TestUser'));
      });
      expect(result.current.state.recentRetweets).toHaveLength(1);
      expect(result.current.state.recentRetweets[0].id).toBe('rt_1');
    });

    it('should update prize pool when reaching 100 RTs', () => {
      const { result } = renderHook(() => useGameState());
      act(() => {
        for (let i = 0; i < 100; i++) {
          result.current.addRetweet(makeRT(`rt_${i}`, `User${i}`));
        }
      });
      expect(result.current.state.totalRetweets).toBe(100);
      expect(result.current.state.prizePool).toBe(150);
    });

    it('should cap countdown at 1 hour (3600s)', () => {
      const { result } = renderHook(() => useGameState());
      act(() => {
        for (let i = 0; i < 20; i++) {
          result.current.addRetweet(makeRT(`rt_${i}`, `User${i}`));
        }
      });
      expect(result.current.state.countdownSeconds).toBe(3600);
    });

    it('should keep most recent 20 retweets only', () => {
      const { result } = renderHook(() => useGameState());
      act(() => {
        for (let i = 0; i < 25; i++) {
          result.current.addRetweet(makeRT(`rt_${i}`, `User${i}`));
        }
      });
      expect(result.current.state.recentRetweets).toHaveLength(20);
      expect(result.current.state.recentRetweets[0].id).toBe('rt_24');
    });

    it('should reset timeSinceLastRT to 0 on each RT', () => {
      const { result } = renderHook(() => useGameState());
      act(() => {
        result.current.addRetweet(makeRT('rt_1', 'TestUser'));
      });
      expect(result.current.state.timeSinceLastRT).toBe(0);
    });

    it('should correctly track multiple sequential RTs', () => {
      const { result } = renderHook(() => useGameState());
      act(() => {
        result.current.addRetweet(makeRT('rt_1', 'User1'));
        result.current.addRetweet(makeRT('rt_2', 'User2'));
        result.current.addRetweet(makeRT('rt_3', 'User3'));
      });
      expect(result.current.state.totalRetweets).toBe(3);
      expect(result.current.state.prizePool).toBe(100);
      expect(result.current.state.lastRetweeter?.username).toBe('User3');
      expect(result.current.state.recentRetweets[0].id).toBe('rt_3');
    });
  });

  describe('countdown (single tick)', () => {
    it('should decrement by 1 each second', () => {
      const { result } = renderHook(() => useGameState());
      const initial = result.current.state.countdownSeconds;
      act(() => {
        vi.advanceTimersByTime(1000);
      });
      expect(result.current.state.countdownSeconds).toBe(initial - 1);
    });
  });

  describe('resetGame', () => {
    it('should reset all state to initial values', () => {
      const { result } = renderHook(() => useGameState());
      act(() => {
        for (let i = 0; i < 10; i++) {
          result.current.addRetweet(makeRT(`rt_${i}`, `User${i}`));
        }
      });
      expect(result.current.state.totalRetweets).toBe(10);

      act(() => {
        result.current.resetGame();
      });

      expect(result.current.state.phase).toBe('running');
      expect(result.current.state.countdownSeconds).toBe(1800);
      expect(result.current.state.totalRetweets).toBe(0);
      expect(result.current.state.prizePool).toBe(100);
      expect(result.current.state.lastRetweeter).toBeNull();
      expect(result.current.state.recentRetweets).toEqual([]);
    });
  });
});
